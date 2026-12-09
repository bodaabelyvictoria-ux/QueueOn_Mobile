# QA Report

## Build Validation
- [ ] `npm run lint` passes
- [ ] `npm run build` passes

## Happy Path Checklist
- [ ] Register new account -> redirected to profile setup
- [ ] Complete profile (name, role, district)
- [ ] Requester: Create a new request
- [ ] Requester: See request in list
- [ ] Provider: See open request in list
- [ ] Provider: Accept request
- [ ] Provider: Mark in progress
- [ ] Provider: Mark done (awaiting confirmation)
- [ ] Requester: Confirm completion
- [ ] Requester: Submit rating

## Security
- [ ] RLS enabled on all tables
- [ ] No service key in client code
- [ ] Middleware protects authenticated routes
