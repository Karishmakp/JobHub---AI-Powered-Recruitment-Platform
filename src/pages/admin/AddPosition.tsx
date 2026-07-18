import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  MapPin,
  Wallet,
  FileText,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { createPosition } from "../../data/store";

type Level = "Entry" | "Junior" | "Mid" | "Senior";

interface FormState {
  title: string;
  level: Level;
  department: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  description: string;
}

const LEVELS: Level[] = ["Entry", "Junior", "Mid", "Senior"];

export default function AddPosition() {
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState>({
    title: "",
    level: "Mid",
    department: "",
    location: "",
    salaryMin: "",
    salaryMax: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  function update(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.title.trim()) next.title = "Job title is required";
    if (!form.department.trim()) next.department = "Department is required";
    if (!form.location.trim()) next.location = "Location is required";

    const min = Number(form.salaryMin);
    const max = Number(form.salaryMax);

    if (!form.salaryMin) next.salaryMin = "Minimum salary is required";
    if (!form.salaryMax) next.salaryMax = "Maximum salary is required";
    if (form.salaryMin && form.salaryMax && min > max) {
      next.salaryMax = "Maximum must be greater than minimum";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    try {
      setLoading(true);

      await createPosition({
        title: form.title,
        level: form.level as any,
        department: form.department,
        location: form.location,
        salaryMin: Number(form.salaryMin),
        salaryMax: Number(form.salaryMax),
        description: form.description,
        postedOn: new Date().toISOString(),
      });

      toast.success("Position created successfully");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to create position");
    } finally {
      setLoading(false);
    }
  }

  const salaryPreview =
    form.salaryMin && form.salaryMax
      ? `₹${Number(form.salaryMin).toLocaleString()} – ₹${Number(
          form.salaryMax
        ).toLocaleString()} LPA`
      : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Add New Position</h1>
        <p className="text-sm text-gray-500">Open a new role for candidates to apply to</p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <form onSubmit={submit} noValidate className="px-6 py-6 sm:px-8 sm:py-8">
          {/* Section: Role details */}
          <div className="space-y-5">
            <SectionLabel icon={Briefcase} text="Role details" />

            <Field label="Job title" error={errors.title} required>
              <input
                name="title"
                placeholder="e.g. Senior Product Designer"
                value={form.title}
                onChange={update}
                className={inputClass(!!errors.title)}
              />
            </Field>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Level" required>
                <select
                  name="level"
                  value={form.level}
                  onChange={update}
                  className={inputClass(false) + " cursor-pointer"}
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Department" error={errors.department} required>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    name="department"
                    placeholder="e.g. Engineering"
                    value={form.department}
                    onChange={update}
                    className={inputClass(!!errors.department) + " pl-9"}
                  />
                </div>
              </Field>
            </div>

            <Field label="Location" error={errors.location} required>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  name="location"
                  placeholder="e.g. Remote, or Bengaluru, IN"
                  value={form.location}
                  onChange={update}
                  className={inputClass(!!errors.location) + " pl-9"}
                />
              </div>
            </Field>
          </div>

          {/* Section: Compensation */}
          <div className="mt-8 space-y-5 border-t border-gray-100 pt-8">
            <SectionLabel icon={Wallet} text="Compensation" />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Minimum salary (LPA)" error={errors.salaryMin} required>
                <input
                  name="salaryMin"
                  type="number"
                  min={0}
                  placeholder="6"
                  value={form.salaryMin}
                  onChange={update}
                  className={inputClass(!!errors.salaryMin)}
                />
              </Field>

              <Field label="Maximum salary (LPA)" error={errors.salaryMax} required>
                <input
                  name="salaryMax"
                  type="number"
                  min={0}
                  placeholder="9"
                  value={form.salaryMax}
                  onChange={update}
                  className={inputClass(!!errors.salaryMax)}
                />
              </Field>
            </div>

            {salaryPreview && !errors.salaryMax && (
              <p className="text-sm text-gray-500">
                Range shown to candidates:{" "}
                <span className="font-semibold text-gray-700">{salaryPreview}</span>
              </p>
            )}
          </div>

          {/* Section: Description */}
          <div className="mt-8 space-y-5 border-t border-gray-100 pt-8">
            <SectionLabel icon={FileText} text="Description" />

            <Field label="Job description">
              <textarea
                name="description"
                placeholder="Outline responsibilities, requirements, and what makes this role great..."
                value={form.description}
                onChange={update}
                rows={6}
                className={inputClass(false) + " resize-y"}
              />
              <p className="mt-1.5 text-right text-xs text-gray-400">
                {form.description.length} characters
              </p>
            </Field>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/admin/dashboard")}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Creating..." : "Create Position"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- helpers ---------- */

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-gray-800",
    "placeholder:text-gray-400 transition",
    "focus:outline-none focus:ring-2 focus:ring-brand-100 focus:border-brand-500",
    hasError ? "border-red-300 focus:ring-red-100 focus:border-red-400" : "border-gray-200",
  ].join(" ");
}

function SectionLabel({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-brand-600" />
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
        {text}
      </h2>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}