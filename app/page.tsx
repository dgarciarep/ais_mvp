"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/libsupabaseClient";

type Story = {
  id: number;
  title: string;
  content: string | null;
  created_at: string;
};

export default function Home() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load stories on first render
  useEffect(() => {
    const loadStories = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        setError(error.message);
      } else {
        setStories(data || []);
      }

      setLoading(false);
    };

    loadStories();
  }, []);

  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    setSaving(true);
    setError(null);

    const { data, error } = await supabase
      .from("stories")
      .insert([{ title, content }])
      .select()
      .single();

    if (error) {
      console.error(error);
      setError(error.message);
    } else if (data) {
      setStories((prev) => [data as Story, ...prev]);
      setTitle("");
      setContent("");
    }

    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <h1 className="text-3xl font-bold mb-2">
          AI Stories – MVP Playground
        </h1>
        <p className="text-slate-300 mb-6">
          Simple example: create and list stories stored in Supabase.
        </p>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 shadow-lg">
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
              <label className="block text-sm mb-1">Content (optional)</label>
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

            {error && (
              <p className="text-sm text-red-400">
                Error: {error}
              </p>
            )}
          </form>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <h2 className="text-xl font-semibold mb-3">Stories</h2>

          {loading ? (
            <p className="text-sm text-slate-400">Loading stories…</p>
          ) : stories.length === 0 ? (
            <p className="text-sm text-slate-400">No stories yet. Create one above.</p>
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
      </div>
    </main>
  );
}
