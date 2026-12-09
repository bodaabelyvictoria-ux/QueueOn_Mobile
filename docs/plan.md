# QueueOn MVP Plan

## Overview
Marketplace connecting Requesters (need someone to stand in line) with Providers (stand in line for pay). Three districts in Lima, Peru.

## Stack
- Next.js 15 App Router + TypeScript
- Supabase (Auth + Postgres + RLS)
- shadcn/ui + Tailwind CSS
- Zod validation
- Server Actions for mutations

## Features
1. Email/password auth with role selection (requester/provider)
2. Profile management with district selection
3. Request CRUD with status workflow
4. Provider job acceptance and progress tracking
5. Rating system (1-5 stars + comment)
6. Role-aware dashboard with summary cards
