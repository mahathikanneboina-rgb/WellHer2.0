"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { MessageCircleHeart, Send, Star } from "lucide-react";

interface Review {
  id: string;
  displayName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export function FeedbackSection() {
  const { status } = useSession();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/feedback?limit=6")
      .then((response) => response.json())
      .then((payload) => {
        if (payload.success) setReviews(payload.data.reviews ?? []);
      })
      .catch(() => setReviews([]));
  }, []);

  const submitFeedback = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setError(payload.message || "Unable to save your feedback.");
        return;
      }

      const saved = payload.data as Review;
      setReviews((current) => [
        saved,
        ...current.filter((review) => review.id !== saved.id),
      ].slice(0, 6));
      setComment("");
      setRating(5);
      setMessage("Thank you! Your feedback has been added.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(value));

  return (
    <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        <div className="lg:col-span-5 rounded-[2rem] border border-berry-border bg-gradient-to-br from-berry-soft/70 via-surface to-lavender-soft/55 p-6 sm:p-8 shadow-card">
          <div className="flex items-center gap-3">
            <span className="h-11 w-11 rounded-2xl border border-berry-border bg-surface text-berry flex items-center justify-center">
              <MessageCircleHeart className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry-dark">
                Share your experience
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                How did WellHer feel?
              </h2>
            </div>
          </div>

          {status === "loading" ? (
            <div className="mt-5 h-28 rounded-2xl bg-surface/70 animate-pulse" />
          ) : status === "authenticated" ? (
            <form onSubmit={submitFeedback} className="mt-5 space-y-4">
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-ink">Your rating</legend>
                <div className="flex items-center gap-1.5" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} star${star === 1 ? "" : "s"}`}
                        onMouseEnter={() => setHoverRating(star)}
                        onFocus={() => setHoverRating(star)}
                        onBlur={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="cursor-pointer rounded-lg p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-7 w-7 transition-colors ${
                            active ? "fill-[#C978A5] text-[#C978A5]" : "text-[#DCCFD9]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label htmlFor="wellher-feedback" className="block">
                <span className="mb-2 block text-sm font-semibold text-ink">Your comment</span>
                <textarea
                  id="wellher-feedback"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  maxLength={600}
                  rows={4}
                  required
                  placeholder="Tell us what helped or what you would like improved..."
                  className="w-full resize-none rounded-2xl border border-line-strong bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-soft focus:border-berry focus:outline-none focus:ring-4 focus:ring-berry-soft/70"
                />
              </label>

              {error && (
                <p role="alert" className="rounded-xl bg-[#FFF0F3] px-3 py-2 text-xs text-[#A44267]">
                  {error}
                </p>
              )}
              {message && (
                <p role="status" className="rounded-xl bg-sage-soft px-3 py-2 text-xs text-sage-dark">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || comment.trim().length < 3}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-berry to-berry-dark px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sharing..." : "Share feedback"}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-2xl border border-berry-border bg-surface p-5">
              <p className="text-sm leading-relaxed text-ink-muted">
                Log in to rate WellHer and share your experience with the community.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-r from-berry to-berry-dark px-5 py-2.5 text-sm font-semibold text-white"
              >
                Log in to give feedback
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-[2rem] border border-line bg-surface p-6 sm:p-8 shadow-card">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry-dark">
                Community reviews
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-ink">
                What WellHer members say
              </h2>
            </div>
            {reviews.length > 0 && (
              <span className="rounded-full border border-berry-border bg-berry-soft px-3 py-1 text-xs font-semibold text-berry-dark">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {reviews.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-line-strong bg-cream-soft/60 px-5 py-10 text-center">
                <p className="text-sm font-medium text-ink-muted">
                  Reviews will appear here after members share their feedback.
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-line bg-gradient-to-br from-surface to-berry-soft/25 p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink">
                      {review.displayName}
                    </p>
                    <div className="flex shrink-0" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= review.rating
                              ? "fill-[#C978A5] text-[#C978A5]"
                              : "text-[#DCCFD9]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {review.comment}
                  </p>
                  <p className="mt-3 text-[11px] text-ink-soft">
                    {formatDate(review.createdAt)}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
