"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Loader2, MessageCircle, Reply, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/user-avatar";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";
import { addCommentAction, deleteCommentAction } from "../actions";
import { normalizeReplyMention } from "../reply-mention";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { FieldError } from "@/components/field-error";
import { UserDisplayName } from "@/components/user-display-name";
import { formatUserLabel } from "@/lib/user-label";
import { useActionToast } from "@/hooks/use-action-toast";

interface CommentAuthor {
  profile: { name: string; username: string; avatarUrl: string | null } | null;
}
export interface CommentNode {
  id: string;
  body: string;
  authorId: string;
  removed: boolean;
  createdAt: string | Date;
  author: CommentAuthor;
  replies?: CommentNode[];
}

const MENTION_RE = /^@([a-zA-Z0-9_]+)\b/;

function CommentBody({ body, removed }: { body: string; removed: boolean }) {
  const t = useTranslations("collab");

  if (removed) {
    return (
      <span className="italic text-muted-foreground">{t("removedComment")}</span>
    );
  }

  const match = body.match(MENTION_RE);
  if (!match || match.index !== 0) {
    return <>{body}</>;
  }

  // Reply prefix uses @username (mention handle), not UserDisplayName — TikTok-style 2-level thread.
  const username = match[1];
  const rest = body.slice(match[0].length);
  return (
    <>
      <Link
        href={`/u/${username}`}
        className="font-medium text-primary hover:underline"
      >
        @{username}
      </Link>
      {rest}
    </>
  );
}

export function CommentSection({
  projectId,
  comments,
  currentUserId,
  canComment,
  isProjectOwner,
}: {
  projectId: string;
  comments: CommentNode[];
  currentUserId?: string;
  canComment: boolean;
  isProjectOwner: boolean;
}) {
  const total = comments.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0);
  const t = useTranslations("collab");
  const common = useTranslations("common");

  return (
    <section className="space-y-5">
      <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
        <MessageCircle className="size-4 text-muted-foreground" />{" "}
        {t("commentsTitle")}
        <span className="text-sm font-normal text-muted-foreground">
          ({total})
        </span>
      </h2>

      {canComment ? (
        <CommentComposer projectId={projectId} />
      ) : (
        <p className="text-sm text-muted-foreground">
          {t("signInToComment")}{" "}
          <Link href="/" className="font-medium text-primary hover:underline">
            {common("signIn")}
          </Link>
        </p>
      )}

      {comments.length === 0 ? (
        <EmptyState icon={MessageCircle} title={t("noComments")} />
      ) : (
        <div className="space-y-5">
          {comments.map((c) => (
            <CommentThread
              key={c.id}
              root={c}
              projectId={projectId}
              currentUserId={currentUserId}
              canComment={canComment}
              isProjectOwner={isProjectOwner}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CommentComposer({
  projectId,
  parentId,
  initialBody = "",
  mentionUsername,
  onDone,
  autoFocus,
}: {
  projectId: string;
  parentId?: string;
  initialBody?: string;
  mentionUsername?: string;
  onDone?: () => void;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("collab");
  const common = useTranslations("common");
  const [body, setBody] = React.useState(initialBody);
  const [pending, start] = React.useTransition();
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  React.useEffect(() => {
    setBody(initialBody);
  }, [initialBody, parentId]);

  function submit() {
    const trimmed = body.trim();
    if (!trimmed) return;
    const normalized =
      mentionUsername ? normalizeReplyMention(trimmed, mentionUsername) : trimmed;
    start(async () => {
      const res = await addCommentAction({
        projectId,
        body: normalized,
        parentId,
      });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      setBody("");
      onDone?.();
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <Textarea
        id="body"
        autoFocus={autoFocus}
        value={body}
        onChange={(e) => {
          clear("body");
          setBody(e.target.value);
        }}
        placeholder={parentId ? t("replyPlaceholder") : t("commentPlaceholder")}
        className={fieldProps("body", "min-h-20").className}
        aria-invalid={fieldProps("body")["aria-invalid"]}
      />
      <FieldError message={errorMessage("body")} field="body" />
      <div className="flex justify-end gap-2">
        {onDone && (
          <Button variant="ghost" size="sm" onClick={onDone}>
            {common("cancel")}
          </Button>
        )}
        <Button size="sm" onClick={submit} disabled={pending || !body.trim()}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {parentId ? t("reply") : common("post")}
        </Button>
      </div>
    </div>
  );
}

function CommentActions({
  comment,
  projectId,
  currentUserId,
  canComment,
  isProjectOwner,
  replyParentId,
  replyMention,
  mentionUsername,
}: {
  comment: CommentNode;
  projectId: string;
  currentUserId?: string;
  canComment: boolean;
  isProjectOwner: boolean;
  replyParentId: string;
  replyMention?: string;
  mentionUsername?: string;
}) {
  const router = useRouter();
  const t = useTranslations("collab");
  const common = useTranslations("common");
  const { handleResult } = useActionToast();
  const [replying, setReplying] = React.useState(false);
  const [pending, start] = React.useTransition();
  const canDelete =
    !comment.removed &&
    (comment.authorId === currentUserId || isProjectOwner);

  function remove() {
    start(async () => {
      const res = await deleteCommentAction(comment.id);
      if (!handleResult(res)) return;
      router.refresh();
    });
  }

  return (
    <>
      <div className="mt-1 flex items-center gap-3 pl-1">
        {canComment && (
          <button
            type="button"
            onClick={() => setReplying((v) => !v)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <Reply className="size-3" /> {t("reply")}
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3" /> {common("delete")}
          </button>
        )}
        {currentUserId &&
          comment.authorId !== currentUserId &&
          !comment.removed && (
            <ReportDialog
              targetType="COMMENT"
              targetId={comment.id}
              trigger={
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  {common("report")}
                </button>
              }
            />
          )}
      </div>

      {replying && (
        <div className="mt-2">
          <CommentComposer
            projectId={projectId}
            parentId={replyParentId}
            initialBody={replyMention ?? ""}
            mentionUsername={mentionUsername}
            autoFocus
            onDone={() => setReplying(false)}
          />
        </div>
      )}
    </>
  );
}

function CommentBubble({ comment }: { comment: CommentNode }) {
  const author = comment.author.profile;

  return (
    <div className="rounded-lg rounded-tl-sm border border-border bg-card px-4 py-3">
      <div className="mb-1 flex items-center gap-2">
        {author ? (
          <Link
            href={`/u/${author.username}`}
            className="text-sm font-semibold hover:text-primary"
          >
            <UserDisplayName
              name={author.name}
              username={author.username}
              className="text-sm font-semibold"
            />
          </Link>
        ) : (
          <span className="text-sm font-semibold">—</span>
        )}
        <TimeAgo
          date={comment.createdAt}
          className="text-xs text-muted-foreground"
        />
      </div>
      <p className="whitespace-pre-wrap break-words text-sm text-foreground/90">
        <CommentBody body={comment.body} removed={comment.removed} />
      </p>
    </div>
  );
}

function CommentThread({
  root,
  projectId,
  currentUserId,
  canComment,
  isProjectOwner,
}: {
  root: CommentNode;
  projectId: string;
  currentUserId?: string;
  canComment: boolean;
  isProjectOwner: boolean;
}) {
  const author = root.author.profile;

  return (
    <div className="flex gap-3">
      <UserAvatar
        name={author?.name ?? "?"}
        src={author?.avatarUrl}
        label={
          author?.username
            ? formatUserLabel(author.name, author.username)
            : undefined
        }
        className="size-9"
      />
      <div className="min-w-0 flex-1">
        <CommentBubble comment={root} />
        <CommentActions
          comment={root}
          projectId={projectId}
          currentUserId={currentUserId}
          canComment={canComment}
          isProjectOwner={isProjectOwner}
          replyParentId={root.id}
        />

        {root.replies && root.replies.length > 0 && (
          <div className="mt-3 space-y-3 border-l border-border pl-4">
            {root.replies.map((reply) => (
              <ReplyItem
                key={reply.id}
                reply={reply}
                projectId={projectId}
                currentUserId={currentUserId}
                canComment={canComment}
                isProjectOwner={isProjectOwner}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ReplyItem({
  reply,
  projectId,
  currentUserId,
  canComment,
  isProjectOwner,
}: {
  reply: CommentNode;
  projectId: string;
  currentUserId?: string;
  canComment: boolean;
  isProjectOwner: boolean;
}) {
  const author = reply.author.profile;
  const mention =
    author?.username ? `@${author.username} ` : undefined;

  return (
    <div className="flex gap-3">
      <UserAvatar
        name={author?.name ?? "?"}
        src={author?.avatarUrl}
        label={
          author?.username
            ? formatUserLabel(author.name, author.username)
            : undefined
        }
        className="size-8"
      />
      <div className="min-w-0 flex-1">
        <CommentBubble comment={reply} />
        <CommentActions
          comment={reply}
          projectId={projectId}
          currentUserId={currentUserId}
          canComment={canComment}
          isProjectOwner={isProjectOwner}
          replyParentId={reply.id}
          replyMention={mention}
          mentionUsername={author?.username}
        />
      </div>
    </div>
  );
}
