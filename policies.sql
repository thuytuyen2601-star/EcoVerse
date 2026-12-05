-- Review with the project owner before production use.
-- Requires schema.sql to have been applied first.

create or replace function public.current_ecolab_role()
returns public.user_role
language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_ecolab_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select coalesce(public.current_ecolab_role() = 'admin', false);
$$;

create or replace function public.is_ecolab_teacher_or_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select coalesce(public.current_ecolab_role() in ('teacher','admin'), false);
$$;

create or replace function public.create_ecolab_profile()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name',''), 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_ecolab on auth.users;
create trigger on_auth_user_created_ecolab
after insert on auth.users
for each row execute procedure public.create_ecolab_profile();

create or replace function public.protect_ecolab_profile_role()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if old.role is distinct from new.role and auth.uid() is not null and not public.is_ecolab_admin() then
    raise exception 'Only an ECO-LAB administrator can change a profile role';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_ecolab_profile_role_trigger on public.profiles;
create trigger protect_ecolab_profile_role_trigger
before update on public.profiles
for each row execute procedure public.protect_ecolab_profile_role();


create or replace function public.can_read_ecolab_profile(target_user uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select target_user = auth.uid() or public.is_ecolab_admin() or exists (
    select 1 from public.class_members cm join public.classes c on c.id = cm.class_id
    where cm.student_id = target_user and c.teacher_id = auth.uid()
  );
$$;

create or replace function public.is_ecolab_class_teacher(target_class uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.classes c where c.id = target_class and c.teacher_id = auth.uid()); $$;

create or replace function public.is_ecolab_class_member(target_class uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.class_members cm where cm.class_id = target_class and cm.student_id = auth.uid()); $$;

create or replace function public.can_read_ecolab_attempt(target_attempt uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.attempts a where a.id = target_attempt and
    (a.user_id = auth.uid() or public.is_ecolab_admin() or public.is_ecolab_class_teacher(a.class_id)));
$$;

create or replace function public.owns_ecolab_attempt(target_attempt uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.attempts a where a.id = target_attempt and (a.user_id = auth.uid() or public.is_ecolab_admin())); $$;

-- Profiles
create policy "profiles_read_self_class_teacher_or_admin" on public.profiles for select
using (public.can_read_ecolab_profile(id));
create policy "profiles_update_self_or_admin" on public.profiles for update
using (id = auth.uid() or public.is_ecolab_admin())
with check (id = auth.uid() or public.is_ecolab_admin());

-- Classes and membership
create policy "classes_read_members_teacher_admin" on public.classes for select
using (teacher_id = auth.uid() or public.is_ecolab_admin() or public.is_ecolab_class_member(id));
create policy "classes_insert_teacher_admin" on public.classes for insert
with check ((teacher_id = auth.uid() and public.is_ecolab_teacher_or_admin()) or public.is_ecolab_admin());
create policy "classes_update_teacher_admin" on public.classes for update
using (teacher_id = auth.uid() or public.is_ecolab_admin())
with check (teacher_id = auth.uid() or public.is_ecolab_admin());
create policy "classes_delete_teacher_admin" on public.classes for delete
using (teacher_id = auth.uid() or public.is_ecolab_admin());

create policy "class_members_read_related" on public.class_members for select
using (student_id = auth.uid() or public.is_ecolab_admin() or public.is_ecolab_class_teacher(class_id));
create policy "class_members_manage_teacher_admin" on public.class_members for all
using (public.is_ecolab_admin() or public.is_ecolab_class_teacher(class_id))
with check (public.is_ecolab_admin() or public.is_ecolab_class_teacher(class_id));

-- Public learning content: read for signed-in and anonymous users; write only by admin.
create policy "modules_read_all" on public.modules for select using (true);
create policy "modules_admin_all" on public.modules for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "lessons_read_all" on public.lessons for select using (true);
create policy "lessons_admin_all" on public.lessons for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "simulation_configs_read_all" on public.simulation_configs for select using (true);
create policy "simulation_configs_admin_all" on public.simulation_configs for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "data_sources_read_all" on public.data_sources for select using (true);
create policy "data_sources_admin_all" on public.data_sources for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "ecosystems_read_all" on public.ecosystems for select using (true);
create policy "ecosystems_admin_all" on public.ecosystems for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "species_read_all" on public.species for select using (true);
create policy "species_admin_all" on public.species for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "ecological_interactions_read_all" on public.ecological_interactions for select using (true);
create policy "ecological_interactions_admin_all" on public.ecological_interactions for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "ecological_factors_read_all" on public.ecological_factors for select using (true);
create policy "ecological_factors_admin_all" on public.ecological_factors for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "parameters_read_all" on public.parameters for select using (true);
create policy "parameters_admin_all" on public.parameters for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "tasks_read_all" on public.tasks for select using (true);
create policy "tasks_admin_all" on public.tasks for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "questions_read_all" on public.questions for select using (true);
create policy "questions_admin_all" on public.questions for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());
create policy "question_keys_admin_only" on public.question_keys for all using (public.is_ecolab_admin()) with check (public.is_ecolab_admin());

-- Learning attempts: students see/write their own work; teachers see attempts in their classes.
create policy "attempts_read_owner_teacher_admin" on public.attempts for select
using (user_id = auth.uid() or public.is_ecolab_admin() or public.is_ecolab_class_teacher(class_id));
create policy "attempts_insert_owner" on public.attempts for insert
with check (user_id = auth.uid() and (class_id is null or public.is_ecolab_class_member(class_id)));
create policy "attempts_update_owner" on public.attempts for update
using (user_id = auth.uid() or public.is_ecolab_admin())
with check ((user_id = auth.uid() and (class_id is null or public.is_ecolab_class_member(class_id))) or public.is_ecolab_admin());
create policy "attempts_delete_owner_admin" on public.attempts for delete
using (user_id = auth.uid() or public.is_ecolab_admin());

create policy "attempt_answers_read_related" on public.attempt_answers for select
using (public.can_read_ecolab_attempt(attempt_id));
create policy "attempt_answers_insert_owner" on public.attempt_answers for insert
with check (public.owns_ecolab_attempt(attempt_id));
create policy "attempt_answers_update_owner" on public.attempt_answers for update
using (public.owns_ecolab_attempt(attempt_id))
with check (public.owns_ecolab_attempt(attempt_id));
create policy "attempt_answers_delete_owner" on public.attempt_answers for delete
using (public.owns_ecolab_attempt(attempt_id));

create policy "simulation_events_read_related" on public.simulation_events for select
using (public.can_read_ecolab_attempt(attempt_id));
create policy "simulation_events_insert_owner" on public.simulation_events for insert
with check (public.owns_ecolab_attempt(attempt_id));
create policy "simulation_events_update_owner" on public.simulation_events for update
using (public.owns_ecolab_attempt(attempt_id))
with check (public.owns_ecolab_attempt(attempt_id));
create policy "simulation_events_delete_owner" on public.simulation_events for delete
using (public.owns_ecolab_attempt(attempt_id));
