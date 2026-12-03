
import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  ClipboardCheck,
  RefreshCw,
  AlertCircle,
  Clock3,
  Eye,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Mail,
  Phone,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

import {
  getOrganizerApplications,
  reviewOrganizerApplication,
  type OrganizerApplication,
  type OrganizerApplicationStatus,
} from "../../services/organizerApplicationService";

type FilterStatus = "ALL" | OrganizerApplicationStatus;
type ReviewAction = "APPROVE" | "REJECT";

const filters: FilterStatus[] = [
  "ALL",
  "PENDING",
  "APPROVED",
  "REJECTED",
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date: string) {
  return new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatusBadge({
  status,
}: {
  status: OrganizerApplicationStatus;
}) {
  const styles = {
    PENDING: "bg-amber-500/10 text-amber-600",
    APPROVED: "bg-emerald-500/10 text-emerald-600",
    REJECTED: "bg-red-500/10 text-red-500",
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function AdminOrganizerApplicationsPage() {
  const { user } = useAuth();

  const [applications, setApplications] = useState<
    OrganizerApplication[]
  >([]);

  const [selectedApplication, setSelectedApplication] =
    useState<OrganizerApplication | null>(null);

  const [statusFilter, setStatusFilter] =
    useState<FilterStatus>("PENDING");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [reviewAction, setReviewAction] =
    useState<ReviewAction | null>(null);

  const [rejectionReason, setRejectionReason] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getOrganizerApplications({
        page,
        limit: 10,
        status:
          statusFilter === "ALL"
            ? undefined
            : statusFilter,
      });

      setApplications(response.data.applications);
      setTotal(response.data.pagination.total);
      setTotalPages(response.data.pagination.totalPages);
      setHasPreviousPage(
        response.data.pagination.hasPreviousPage
      );
      setHasNextPage(
        response.data.pagination.hasNextPage
      );
    } catch {
      setError(
        "Unable to retrieve organizer applications. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;

    void fetchApplications();
  }, [fetchApplications, user?.role]);

  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  const handleFilterChange = (filter: FilterStatus) => {
    setStatusFilter(filter);
    setPage(1);
    setSelectedApplication(null);
    setActionError("");
  };

  const openReviewDialog = (action: ReviewAction) => {
    setReviewAction(action);
    setRejectionReason("");
    setActionError("");
  };

  const closeReviewDialog = () => {
    if (isReviewing) return;

    setReviewAction(null);
    setRejectionReason("");
  };

  const handleReview = async () => {
    if (!selectedApplication || !reviewAction) return;

    if (
      reviewAction === "REJECT" &&
      rejectionReason.trim().length < 10
    ) {
      setActionError(
        "Please provide a rejection reason of at least 10 characters."
      );
      return;
    }

    try {
      setIsReviewing(true);
      setActionError("");

      await reviewOrganizerApplication(
        selectedApplication._id,
        reviewAction === "APPROVE"
          ? { action: "APPROVE" }
          : {
              action: "REJECT",
              rejectionReason: rejectionReason.trim(),
            }
      );

      setReviewAction(null);
      setSelectedApplication(null);
      setRejectionReason("");

      await fetchApplications();
    } catch (error) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error
          ? (
              error as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setActionError(
        message || "Unable to review this application. Please try again."
      );
      setReviewAction(null);
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[var(--muted)]">
            Workspace / Administration
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Organizer applications
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Review applications and manage access to the Organizer workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchApplications()}
          disabled={isLoading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Matching applications
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold-soft)]">
              <ClipboardCheck size={19} />
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums">
            {total}
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Based on the selected status filter
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Current review queue
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Clock3 size={19} />
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums">
            {statusFilter === "PENDING" ? total : "—"}
          </p>

          <p className="mt-1 text-xs text-[var(--muted)]">
            {statusFilter === "PENDING"
              ? "Pending applications"
              : "Select Pending to view the review queue"}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold">
            Application records
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Review submitted organizer applications.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => handleFilterChange(filter)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                statusFilter === filter
                  ? "bg-[var(--gold-soft)] text-[var(--foreground)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
              }`}
            >
              {filter === "ALL"
                ? "All"
                : filter.charAt(0) +
                  filter.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </section>

      {actionError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-500">
          <AlertCircle size={17} />
          {actionError}
        </div>
      )}

      {/* Application list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={28}
          />

          <p className="mt-3 font-semibold">
            Something went wrong
          </p>

          <p className="mt-1 text-sm text-[var(--muted)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void fetchApplications()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)]"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-soft)]">
            <ClipboardCheck size={25} />
          </span>

          <h2 className="mt-4 text-lg font-semibold">
            No applications found
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            There are currently no applications matching this filter.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Organization</th>
                    <th className="px-5 py-4">Submitted</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {applications.map((application) => (
                    <tr
                      key={application._id}
                      className="transition hover:bg-[var(--surface-secondary)]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold">
                          {application.applicant.fullName}
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {application.applicant.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm">
                        {application.organizationName || "Individual"}
                      </td>

                      <td className="px-5 py-4 text-xs text-[var(--muted)]">
                        {formatDate(application.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={application.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedApplication(application)
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:bg-[var(--surface-secondary)]"
                        >
                          <Eye size={14} />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {applications.map((application) => (
              <article
                key={application._id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">
                      {application.applicant.fullName}
                    </h3>
                    <p className="mt-1 truncate text-xs text-[var(--muted)]">
                      {application.applicant.email}
                    </p>
                  </div>

                  <StatusBadge status={application.status} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
                  <div>
                    <p className="text-xs font-medium">
                      {application.organizationName || "Individual"}
                    </p>
                    <p className="mt-1 text-[10px] text-[var(--muted)]">
                      {formatDate(application.createdAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedApplication(application)
                    }
                    className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold"
                  >
                    Review
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-5">
              <p className="text-xs text-[var(--muted)]">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!hasPreviousPage}
                  onClick={() => setPage((current) => current - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Application details modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/55 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedApplication(null);
            }
          }}
        >
          <section className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-5 sm:p-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--primary)]">
                  Organizer application
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  Applicant details
                </h2>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Submitted {formatDateTime(selectedApplication.createdAt)}
                </p>
              </div>

              <StatusBadge status={selectedApplication.status} />
            </div>

            <div className="max-h-[65vh] space-y-6 overflow-y-auto p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    Applicant
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {selectedApplication.applicant.fullName}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    Organization
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {selectedApplication.organizationName || "Individual"}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                  <Mail size={15} />
                  <span className="break-all">
                    {selectedApplication.applicant.email}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                  <Phone size={15} />
                  {selectedApplication.phone}
                </div>

                {selectedApplication.website && (
                  <div className="sm:col-span-2">
                    <a
                      href={selectedApplication.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-[var(--primary)] hover:underline"
                    >
                      <ExternalLink size={15} />
                      Visit organization website
                    </a>
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--border)] pt-5">
                <h3 className="text-sm font-semibold">
                  Relevant experience
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">
                  {selectedApplication.experience}
                </p>
              </div>

              <div className="border-t border-[var(--border)] pt-5">
                <h3 className="text-sm font-semibold">
                  Reason for applying
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">
                  {selectedApplication.reason}
                </p>
              </div>

              {selectedApplication.status === "REJECTED" &&
                selectedApplication.rejectionReason && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                    <p className="text-xs font-bold text-red-500">
                      Rejection reason
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                      {selectedApplication.rejectionReason}
                    </p>
                  </div>
                )}

              {selectedApplication.reviewedAt && (
                <div className="border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
                  Reviewed on {formatDateTime(selectedApplication.reviewedAt)}
                  {selectedApplication.reviewedBy &&
                    ` by ${selectedApplication.reviewedBy.fullName}`}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--surface-secondary)]"
              >
                Close
              </button>

              {selectedApplication.status === "PENDING" && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => openReviewDialog("REJECT")}
                    className="rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                  >
                    Reject application
                  </button>

                  <button
                    type="button"
                    onClick={() => openReviewDialog("APPROVE")}
                    className="rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition hover:opacity-90"
                  >
                    Approve organizer
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Approval / rejection confirmation */}
      <ConfirmDialog
        isOpen={reviewAction !== null}
        title={
          reviewAction === "APPROVE"
            ? "Approve organizer application?"
            : "Reject organizer application?"
        }
        description={
          reviewAction === "APPROVE"
            ? `Are you sure you want to approve ${selectedApplication?.applicant.fullName}? Their account will be activated with Organizer access.`
            : `Are you sure you want to reject ${selectedApplication?.applicant.fullName}'s application? They will retain normal Attendee access.`
        }
        confirmLabel={
          reviewAction === "APPROVE"
            ? "Yes, approve"
            : "Yes, reject application"
        }
        tone={reviewAction === "REJECT" ? "danger" : "primary"}
        isLoading={isReviewing}
        onClose={closeReviewDialog}
        onConfirm={() => void handleReview()}
      >
        {reviewAction === "REJECT" && (
          <div>
            <label
              htmlFor="rejectionReason"
              className="text-sm font-semibold"
            >
              Reason for rejection
              <span className="ml-1 text-red-500">*</span>
            </label>

            <textarea
              id="rejectionReason"
              rows={4}
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value)
              }
              placeholder="Explain why this application is being rejected..."
              maxLength={1000}
              className="mt-2 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
            />

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-xs text-[var(--muted)]">
                Minimum 10 characters required.
              </p>

              <p className="text-xs text-[var(--muted)]">
                {rejectionReason.trim().length}/1000
              </p>
            </div>

            {actionError && (
              <p className="mt-2 text-xs text-red-500">
                {actionError}
              </p>
            )}
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default AdminOrganizerApplicationsPage;
