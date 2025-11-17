"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/libsupabaseClient";

type Story = {
  id: number;
  title: string;
  content: string | null;
  created_at: string;
  user_id: string | null;
};

export default function Home() {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Stories state
  const [stories, setStories] = useState<Story[]>([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [storiesError, setStoriesError] = useState<string | null>(null);

  // Listen to auth changes + get current user on first load
  useEffect(() => {
    const getInitialUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data.user) {
        setUser(data.user);
      }
      setAuthLoading(false);
    };

    getInitialUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Load stories when user is available
  useEffect(() => {
    const loadStories = async () => {
      if (!user) {
        setStories([]);
        setLoadingStories(false);
        return;
      }

      setLoadingStories(true);
      setStoriesError(null);

      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        setStoriesError(error.message);
      } else {
        setStories(data || []);
      }

      setLoadingStories(false);
    };

    loadStories();
  }, [user]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authEmail || !authPassword) {
      setAuthError("Please enter email and password.");
      return;
    }

    setAuthSubmitting(true);

    const { error } = await supabase.auth.signUp({
      email: authEmail,
      password: authPassword,
    });

    if (error) {
      console.error(error);
      setAuthError(error.message);
    } else {
      setAuthError(
        "Sign up successful. Check your email (if email confirmation is enabled) and then log in."
      );
    }

    setAuthSubmitting(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authEmail || !authPassword) {
      setAuthError("Please enter email and password.");
      return;
    }

    setAuthSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: authPassword,
    });

    if (error) {
      console.error(error);
      setAuthError(error.message);
    }

    setAuthSubmitting(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setStories([]);
  };

  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;
    if (!title.trim()) return;

    setSaving(true);
    setStoriesError(null);

    const { data, error } = await supabase
      .from("stories")
      .insert([
        {
          title,
          content,
          user_id: user.id,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error(error);
      setStoriesError(error.message);
    } else if (data) {
      setStories((prev) => [data as Story, ...prev]);
      setTitle("");
      setContent("");
    }

    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl space-y-6">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">AI Stories – MVP</h1>
            <p className="text-slate-300 text-sm">
              Auth + personal stories using Next.js & Supabase.
            </p>
          </div>

          {user && (
            <div className="text-right">
              <p className="text-xs text-slate-400 mb-1">
                Logged in as:
              </p>
              <p className="text-xs text-slate-100 mb-2">
                {user.email}
              </p>
              <button
                onClick={handleSignOut}
                className="text-xs rounded-lg border border-slate-700 px-3 py-1 hover:bg-slate-800"
              >
                Log out
              </button>
            </div>
          )}
        </header>

        {/* AUTH CARD */}
        {authLoading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <p className="text-sm text-slate-300">Checking session…</p>
          </div>
        ) : !user ? (
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
            <h2 className="text-xl font-semibold mb-3">
              Log in or create an account
            </h2>

            <form className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Email</label>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Password</label>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </div>

              {authError && (
                <p className="text-sm text-red-400">{authError}</p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleSignIn}
                  disabled={authSubmitting}
                  className="inline-flex items-center rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 disabled:opacity-50"
                >
                  {authSubmitting ? "Working…" : "Log in"}
                </button>

                <button
                  onClick={handleSignUp}
                  disabled={authSubmitting}
                  className="inline-flex items-center rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-50 disabled:opacity-50"
                >
                  {authSubmitting ? "Working…" : "Sign up"}
                </button>
              </div>

              <p className="text-xs text-slate-500">
                For now this is a simple email/password auth. 
                Later we can add social login (Google, etc.).
              </p>
            </form>
          </section>
        ) : null}

        {/* STORIES ONLY WHEN LOGGED IN */}
        {user && (
          <>
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <h2 className="text-xl font-semibold mb-3">New story</h2>

              <form onSubmit={handleAddStory} className="space-y-3">
                <div>
                  <label className="block text-sm mb-1">Title</label>
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Once upon a time..."
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1">
                    Content (optional)
                  </label>
                  <textarea
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={3}
                    placeholder="Add a short description of your story or idea."
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving || !title.trim()}
                  className="inline-flex items-center rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save story"}
                </button>

                {storiesError && (
                  <p className="text-sm text-red-400">
                    Error: {storiesError}
                  </p>
                )}
              </form>
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <h2 className="text-xl font-semibold mb-3">Your stories</h2>

              {loadingStories ? (
                <p className="text-sm text-slate-400">Loading stories…</p>
              ) : stories.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No stories yet. Create one above.
                </p>
              ) : (
                <ul className="space-y-3">
                  {stories.map((story) => (
                    <li
                      key={story.id}
                      className="border border-slate-800 rounded-xl p-3 bg-slate-950"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-medium">{story.title}</h3>
                        <span className="text-xs text-slate-500">
                          {new Date(story.created_at).toLocaleString()}
                        </span>
                      </div>
                      {story.content && (
                        <p className="text-sm text-slate-200 whitespace-pre-line">
                          {story.content}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
