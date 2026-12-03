import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Tags,
  Pencil,
  Trash2,
  Power,
  Image as ImageIcon,
  RefreshCw,
  X,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import ConfirmDialog from "../../components/ui/ConfirmDialog";
import type { CategoryItem } from "../../types/category";
import {
  createCategory,
  deleteCategory,
  getManagedCategories,
  updateCategory,
} from "../../services/categoryService";

type FormMode = "create" | "edit";

interface CategoryForm {
  name: string;
  description: string;
  imageUrl: string;
}

type PendingAction =
  | { type: "toggle"; category: CategoryItem }
  | { type: "delete"; category: CategoryItem }
  | null;

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  imageUrl: "",
};

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (error as {
      response?: { data?: { message?: string } };
    }).response;

    if (response?.data?.message) return response.data.message;
  }

  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>("create");
  const [editingCategory, setEditingCategory] =
    useState<CategoryItem | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);

  const [pendingAction, setPendingAction] =
    useState<PendingAction>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getManagedCategories();
      setCategories(response.data.categories);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      category.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && category.isActive) ||
      (statusFilter === "INACTIVE" && !category.isActive);

    return matchesSearch && matchesStatus;
  });

  const activeCount = categories.filter(
    (category) => category.isActive,
  ).length;

  const inactiveCount = categories.length - activeCount;

  const openCreateForm = () => {
    setFormMode("create");
    setEditingCategory(null);
    setForm(emptyForm);
    setError("");
    setFormOpen(true);
  };

  const openEditForm = (category: CategoryItem) => {
    setFormMode("edit");
    setEditingCategory(category);
    setForm({
      name: category.name,
      description: category.description,
      imageUrl: category.imageUrl ?? "",
    });
    setError("");
    setFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setFormOpen(false);
    setEditingCategory(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    };

    try {
      if (formMode === "create") {
        await createCategory(payload);
        setSuccess("Category created successfully.");
      } else if (editingCategory) {
        await updateCategory(editingCategory._id, payload);
        setSuccess("Category updated successfully.");
      }

      setFormOpen(false);
      setEditingCategory(null);
      setForm(emptyForm);
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!pendingAction || actionLoading) return;

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      if (pendingAction.type === "toggle") {
        const { category } = pendingAction;

        await updateCategory(category._id, {
          isActive: !category.isActive,
        });

        setSuccess(
          category.isActive
            ? "Category deactivated successfully."
            : "Category activated successfully.",
        );
      } else {
        await deleteCategory(pendingAction.category._id);
        setSuccess("Category deleted successfully.");
      }

      setPendingAction(null);
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const pendingIsDelete = pendingAction?.type === "delete";
  const pendingCategory = pendingAction?.category;

  return (
    <div className="space-y-7">
      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        title={
          pendingIsDelete
            ? "Delete this category?"
            : pendingCategory?.isActive
              ? "Deactivate this category?"
              : "Activate this category?"
        }
        description={
          pendingIsDelete
            ? `You are about to permanently delete "${pendingCategory?.name}". This action cannot be undone.`
            : pendingCategory?.isActive
              ? `"${pendingCategory?.name}" will no longer appear in public category discovery.`
              : `"${pendingCategory?.name}" will become available for event categorization and public discovery.`
        }
        confirmLabel={
          pendingIsDelete
            ? "Delete category"
            : pendingCategory?.isActive
              ? "Deactivate"
              : "Activate category"
        }
        cancelLabel="Cancel"
        tone="danger"
        isLoading={actionLoading}
        onConfirm={handleConfirmAction}
        onClose={() => {
          if (!actionLoading) setPendingAction(null);
        }}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            <Tags size={15} />
            Content management
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Categories
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
            Organize events into meaningful categories and control which
            categories are available to visitors.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Add category
        </button>
      </div>

      {error && !formOpen && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-600"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Total categories</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">
            {categories.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Active categories</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-emerald-600">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Inactive categories</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--muted)]">
            {inactiveCount}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-semibold">All categories</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {filteredCategories.length}{" "}
              {filteredCategories.length === 1 ? "category" : "categories"} shown
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-sm outline-none transition focus:border-[var(--primary)] sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as "ALL" | "ACTIVE" | "INACTIVE",
                )
              }
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm outline-none focus:border-[var(--primary)]"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <button
              type="button"
              onClick={() => void loadCategories()}
              disabled={isLoading}
              aria-label="Refresh categories"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border)] px-3 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-[var(--muted)]">
            <RefreshCw size={22} className="animate-spin text-[var(--primary)]" />
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--primary)]">
              <Tags size={25} />
            </div>
            <h3 className="mt-4 font-semibold">
              {categories.length === 0
                ? "No categories yet"
                : "No matching categories"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              {categories.length === 0
                ? "Create your first category to start organizing events."
                : "Try changing your search or status filter."}
            </p>
            {categories.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]"
              >
                <Plus size={16} />
                Create category
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filteredCategories.map((category) => (
              <div
                key={category._id}
                className="flex flex-col gap-4 p-4 transition hover:bg-[var(--surface-secondary)]/50 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <ImageIcon
                        size={23}
                        className="text-[var(--muted)]"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-semibold">
                        {category.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          category.isActive
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-[var(--surface-secondary)] text-[var(--muted)]"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
                      {category.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {category.eventCount}{" "}
                        {category.eventCount === 1 ? "event" : "events"}
                      </span>
                      <span className="truncate">/{category.slug}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => openEditForm(category)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:bg-[var(--surface-secondary)]"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ type: "toggle", category })
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:bg-[var(--surface-secondary)]"
                  >
                    <Power size={14} />
                    {category.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ type: "delete", category })
                    }
                    disabled={category.eventCount > 0}
                    title={
                      category.eventCount > 0
                        ? "This category has events and cannot be deleted."
                        : "Delete category"
                    }
                    className="inline-flex items-center justify-center rounded-lg border border-red-500/20 p-2 text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label={`Delete ${category.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {formOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-form-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[var(--border)] p-5 sm:p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
                  Category management
                </p>
                <h2
                  id="category-form-title"
                  className="mt-2 text-xl font-bold"
                >
                  {formMode === "create" ? "Create category" : "Edit category"}
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {formMode === "create"
                    ? "Add a new category to your event catalog."
                    : "Update the information for this category."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Close form"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-500"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Category name
                </label>
                <input
                  id="category-name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Music & Concerts"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none transition focus:border-[var(--primary)]"
                />
                <p className="mt-1.5 text-xs text-[var(--muted)]">
                  Between 2 and 80 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-semibold"
                >
                  Description
                </label>
                <textarea
                  id="category-description"
                  required
                  minLength={10}
                  maxLength={500}
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe the types of events that belong in this category..."
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm outline-none transition focus:border-[var(--primary)]"
                />
                <p className="mt-1.5 text-xs text-[var(--muted)]">
                  Between 10 and 500 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="category-image"
                  className="mb-2 block text-sm font-semibold"
                >
                  Image URL <span className="font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="category-image"
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      imageUrl: event.target.value,
                    }))
                  }
                  placeholder="https://example.com/category-image.jpg"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none transition focus:border-[var(--primary)]"
                />

                {form.imageUrl.trim() && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                    <img
                      src={form.imageUrl}
                      alt="Category preview"
                      className="h-14 w-14 rounded-lg object-cover"
                      onError={(event) => {
                        event.currentTarget.style.visibility = "hidden";
                      }}
                    />
                    <span className="text-xs text-[var(--muted)]">
                      Image preview
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isSaving}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving && <RefreshCw size={16} className="animate-spin" />}
                  {isSaving
                    ? "Saving..."
                    : formMode === "create"
                      ? "Create category"
                      : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminCategoriesPage;