import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Facebook,
  Link as LinkIcon,
  Mail,
  MessageCircle,
  Share2,
  Twitter,
  X,
} from "lucide-react";

const SHARE_PLATFORMS = [
  {
    id: "twitter",
    label: "Twitter",
    icon: Twitter,
  },
  {
    id: "facebook",
    label: "Facebook",
    icon: Facebook,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: MessageCircle,
  },
  {
    id: "email",
    label: "Email",
    icon: Mail,
  },
];

function buildShareLinks(post, shareWith) {
  const pageUrl = `${window.location.origin}/blog/${post.slug}`;
  const title = post.title;
  const text = `${title} — ${post.excerpt}\n\nRead more: ${pageUrl}`;
  const shareWithText = shareWith ? `\n\nShare with: ${shareWith}` : "";

  return {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      `${text}${shareWithText}`,
    )}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      pageUrl,
    )}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(
      `${text}${shareWithText}`,
    )}`,
    email: `mailto:?subject=${encodeURIComponent(
      `Check out this story: ${title}`,
    )}&body=${encodeURIComponent(`${text}${shareWithText}`)}`,
    copy: pageUrl,
  };
}

export function ShareBlogModal({ isOpen, onClose, post }) {
  const [copied, setCopied] = useState(false);
  const [shareWith, setShareWith] = useState("");
  const overlayRef = useRef(null);

  const shareLinks = useMemo(() => {
    if (!post || typeof window === "undefined") {
      return {};
    }

    return buildShareLinks(post, shareWith);
  }, [post, shareWith]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !post) {
    return null;
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLinks.copy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleOverlayClick = (event) => {
    if (event.target === overlayRef.current) {
      onClose?.();
    }
  };

  return createPortal(
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.25)]">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
              Share this story
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">
              {post.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
            aria-label="Close share modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {SHARE_PLATFORMS.map((platform) => {
              const Icon = platform.icon;
              const href = shareLinks[platform.id];

              return (
                <a
                  key={platform.id}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-center gap-4 rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-800"
                >
                  <Icon className="h-5 w-5 text-cyan-700 transition group-hover:text-cyan-900" />
                  <span>{platform.label}</span>
                </a>
              );
            })}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Share with (name or email)
            </label>
            <input
              value={shareWith}
              onChange={(event) => setShareWith(event.target.value)}
              placeholder="eg. Olu, admissions officer, family"
              className="w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
            />
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Quick link
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  Copy the article URL directly.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-800 transition hover:border-cyan-300 hover:bg-cyan-100"
              >
                <LinkIcon className="h-4 w-4" />
                <span>{copied ? "Copied" : "Copy link"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
