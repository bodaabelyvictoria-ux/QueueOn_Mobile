# Supabase Schema & RLS

## Tables
- **profiles**: User profiles linked to auth.users via id
- **queue_requests**: Line standing requests with status workflow
- **ratings**: Post-completion ratings (1-5 stars)

## Enums
- `district_enum`: miraflores, san_isidro, santiago_de_surco
- `user_role`: requester, provider
- `request_category`: documents, event, other
- `request_status`: open, accepted, in_progress, awaiting_confirmation, completed, cancelled

## RLS Policies
All tables have RLS enabled.

### profiles
- Users can read/update their own profile
- Providers can read other profiles

### queue_requests
- Requesters can CRUD their own requests
- Providers can read open requests
- Assigned providers can read/update their assigned requests

### ratings
- Requester can create rating for completed requests
- Anyone can read ratings

## Triggers
- `handle_new_user`: Auto-creates profile on auth signup
- `update_updated_at`: Auto-updates timestamp on queue_requests changes
