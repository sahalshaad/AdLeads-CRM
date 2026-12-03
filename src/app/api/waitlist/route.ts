import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createClient } from '@/lib/supabase/server';
import { validateWaitlistInput } from '@/lib/waitlist';

// Handles POST /api/waitlist submissions from the public landing page.
// Uses the public Supabase anon client so our RLS "insert only" policy is enforced.
export async function POST(request: Request) {
  let body: Record<string, unknown>;

  try {
    const parsed = await request.json();
    if (typeof parsed !== 'object' || parsed === null) {
      return NextResponse.json(
        { error: 'Invalid request payload.' },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Could not read form submission.' },
      { status: 400 }
    );
  }

  // Simple spam guard: real visitors never see or fill the hidden "website" field.
  // If a bot fills it, pretend it succeeded without saving anything to Postgres.
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  // Validate all fields on the server (same rules as the client form)
  const validation = validateWaitlistInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: 'Please fix the highlighted fields and try again.',
        fieldErrors: validation.errors,
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Waitlist is not configured yet. Please try again later.' },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();

    // Important: Do NOT chain .select() here because public read is blocked by RLS.
    const { error } = await supabase
      .from('waitlist')
      .insert(validation.values);

    if (error) {
      console.error('Waitlist insert failed:', error.message);
      return NextResponse.json(
        { error: 'Could not save your request right now. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Unexpected waitlist error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again shortly.' },
      { status: 500 }
    );
  }
}
