import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CircleNotch,
  FloppyDisk,
  MapPin,
  PencilSimple,
  Plus,
  Trash,
  X,
} from "@phosphor-icons/react";
import type { Location } from "@diemtua/core/data/locations";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  VERIFICATION,
  type Category,
  type VerificationStatus,
} from "@diemtua/core/lib/categories";
import { useAdmin } from "../lib/admin-context";
import { deleteLocation, saveLocation } from "../lib/api";
import {
  DANGER_BTN,
  INPUT_CLS,
  Panel,
  PRIMARY_BTN,
  SECONDARY_BTN,
  errorMessage,
} from "../lib/ui";

export const Route = createFileRoute("/_admin/locations")({
  head: () => ({
    meta: [{ title: "Quản lý địa điểm · Quản trị Đồng Hành" }],
  }),
  component: LocationsPage,
});

const VERIFICATION_STATUSES = Object.keys(VERIFICATION) as VerificationStatus[];

type Draft = {
  id: string;
  name: string;
  categories: Category[];
  address: string;
  district: string;
  lat: string;
  lng: string;
  phone: string;
  website: string;
  hours: string;
  ageMin: string;
  ageMax: string;
  ageLabel: string;
  verification: VerificationStatus;
  verifiedAt: string;
  source: string;
  price: string;
  description: string;
  services: string;
  supportNeeds: string;
  professionals: string;
};

const EMPTY_DRAFT: Draft = {
  id: "",
  name: "",
  categories: [],
  address: "",
  district: "",
  lat: "",
  lng: "",
  phone: "",
  website: "",
  hours: "",
  ageMin: "0",
  ageMax: "18",
  ageLabel: "",
  verification: "unverified",
  verifiedAt: new Date().toISOString().slice(0, 10),
  source: "",
  price: "",
  description: "",
  services: "",
  supportNeeds: "",
  professionals: "",
};

function toDraft(location: Location): Draft {
  return {
    id: location.id,
    name: location.name,
    categories: location.categories,
    address: location.address,
    district: location.district,
    lat: String(location.lat),
    lng: String(location.lng),
    phone: location.phone,
    website: location.website ?? "",
    hours: location.hours,
    ageMin: String(location.ageMin),
    ageMax: String(location.ageMax),
    ageLabel: location.ageLabel,
    verification: location.verification,
    verifiedAt: location.verifiedAt,
    source: location.source,
    price: location.price,
    description: location.description,
    services: location.services.join("\n"),
    supportNeeds: location.supportNeeds.join("\n"),
    professionals: location.professionals
      .map((item) => [item.name, item.role, item.note ?? ""].join(" | "))
      .join("\n"),
  };
}

const parseList = (value: string) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

function parseProfessionals(value: string) {
  return parseList(value).map((line) => {
    const [name = "", role = "", ...rest] = line.split("|").map((part) => part.trim());
    const note = rest.join(" | ").trim();
    return { name, role, ...(note ? { note } : {}) };
  });
}

function toLocation(draft: Draft): Location {
  const website = draft.website.trim();
  return {
    id: draft.id.trim(),
    name: draft.name.trim(),
    categories: draft.categories,
    address: draft.address.trim(),
    district: draft.district.trim(),
    lat: Number(draft.lat),
    lng: Number(draft.lng),
    phone: draft.phone.trim(),
    ...(website ? { website } : {}),
    hours: draft.hours.trim(),
    ageMin: Number(draft.ageMin),
    ageMax: Number(draft.ageMax),
    ageLabel: draft.ageLabel.trim(),
    verification: draft.verification,
    verifiedAt: draft.verifiedAt.trim(),
    source: draft.source.trim(),
    price: draft.price.trim(),
    description: draft.description.trim(),
    services: parseList(draft.services),
    supportNeeds: parseList(draft.supportNeeds),
    professionals: parseProfessionals(draft.professionals),
  };
}

function LocationForm({
  draft,
  isNew,
  busy,
  onChange,
  onCancel,
  onSubmit,
}: {
  draft: Draft;
  isNew: boolean;
  busy: boolean;
  onChange: (next: Draft) => void;
  onCancel: () => void;
  onSubmit: () => Promise<void>;
}) {
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    onChange({ ...draft, [key]: value });

  function toggleCategory(category: Category, checked: boolean) {
    set(
      "categories",
      checked
        ? [...draft.categories, category]
        : draft.categories.filter((item) => item !== category),
    );
  }

  return (
    <form
      className="space-y-4 rounded-card border border-line p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit();
      }}
      aria-busy={busy}
    >
      <h2 className="m-0 flex items-center gap-2 text-base font-semibold text-ink">
        {isNew ? (
          <Plus size={18} className="text-primary" aria-hidden />
        ) : (
          <PencilSimple size={18} className="text-primary" aria-hidden />
        )}
        {isNew ? "Thêm địa điểm" : `Sửa ${draft.name || draft.id}`}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Mã địa điểm</span>
          <input
            type="text"
            required
            value={draft.id}
            disabled={busy || !isNew}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            placeholder="vi-du-trung-tam-moi"
            onChange={(event) => set("id", event.target.value)}
            className={INPUT_CLS}
          />
          <span className="mt-1 block text-xs text-ink-muted">
            Chữ thường, số và dấu gạch nối. Không đổi được sau khi tạo.
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Tên cơ sở</span>
          <input
            type="text"
            required
            maxLength={200}
            value={draft.name}
            disabled={busy}
            onChange={(event) => set("name", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium text-ink">Loại hình</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {CATEGORY_ORDER.map((category) => (
              <label key={category} className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.categories.includes(category)}
                  disabled={busy}
                  onChange={(event) => toggleCategory(category, event.target.checked)}
                  className="size-4 accent-primary"
                />
                {CATEGORIES[category].label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Địa chỉ</span>
          <input
            type="text"
            required
            maxLength={300}
            value={draft.address}
            disabled={busy}
            onChange={(event) => set("address", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Quận/huyện</span>
          <input
            type="text"
            required
            maxLength={100}
            value={draft.district}
            disabled={busy}
            onChange={(event) => set("district", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Vĩ độ (lat)</span>
          <input
            type="number"
            required
            step="any"
            min={-90}
            max={90}
            value={draft.lat}
            disabled={busy}
            onChange={(event) => set("lat", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Kinh độ (lng)</span>
          <input
            type="number"
            required
            step="any"
            min={-180}
            max={180}
            value={draft.lng}
            disabled={busy}
            onChange={(event) => set("lng", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Điện thoại</span>
          <input
            type="text"
            required
            maxLength={50}
            value={draft.phone}
            disabled={busy}
            onChange={(event) => set("phone", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Website (tùy chọn)</span>
          <input
            type="url"
            maxLength={500}
            value={draft.website}
            disabled={busy}
            onChange={(event) => set("website", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Giờ làm việc</span>
          <input
            type="text"
            required
            maxLength={200}
            value={draft.hours}
            disabled={busy}
            onChange={(event) => set("hours", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Độ tuổi tối thiểu</span>
          <input
            type="number"
            required
            min={0}
            max={99}
            value={draft.ageMin}
            disabled={busy}
            onChange={(event) => set("ageMin", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Độ tuổi tối đa</span>
          <input
            type="number"
            required
            min={0}
            max={99}
            value={draft.ageMax}
            disabled={busy}
            onChange={(event) => set("ageMax", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Nhãn độ tuổi</span>
          <input
            type="text"
            required
            maxLength={100}
            placeholder="3 – 12 tuổi"
            value={draft.ageLabel}
            disabled={busy}
            onChange={(event) => set("ageLabel", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Trạng thái xác minh</span>
          <select
            value={draft.verification}
            disabled={busy}
            onChange={(event) =>
              set("verification", event.target.value as VerificationStatus)
            }
            className={INPUT_CLS}
          >
            {VERIFICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {VERIFICATION[status].label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Ngày xác minh</span>
          <input
            type="date"
            required
            value={draft.verifiedAt}
            disabled={busy}
            onChange={(event) => set("verifiedAt", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Nguồn thông tin</span>
          <textarea
            required
            rows={2}
            maxLength={1000}
            value={draft.source}
            disabled={busy}
            onChange={(event) => set("source", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Giá dịch vụ</span>
          <textarea
            required
            rows={2}
            maxLength={1000}
            value={draft.price}
            disabled={busy}
            onChange={(event) => set("price", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Mô tả</span>
          <textarea
            required
            rows={4}
            maxLength={5000}
            value={draft.description}
            disabled={busy}
            onChange={(event) => set("description", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Dịch vụ (mỗi dòng một mục)</span>
          <textarea
            required
            rows={4}
            value={draft.services}
            disabled={busy}
            onChange={(event) => set("services", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Nhu cầu hỗ trợ (mỗi dòng một mục)
          </span>
          <textarea
            rows={4}
            value={draft.supportNeeds}
            disabled={busy}
            onChange={(event) => set("supportNeeds", event.target.value)}
            className={INPUT_CLS}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Chuyên gia (mỗi dòng: Tên | Vai trò | Ghi chú)
          </span>
          <textarea
            rows={3}
            value={draft.professionals}
            disabled={busy}
            onChange={(event) => set("professionals", event.target.value)}
            placeholder="ThS. Nguyễn Thu Hà | Chuyên viên tâm lý giáo dục | Phụ trách lượng giá"
            className={INPUT_CLS}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={PRIMARY_BTN}>
          {busy ? (
            <>
              <CircleNotch size={16} className="animate-spin" aria-hidden />
              Đang lưu…
            </>
          ) : (
            <>
              <FloppyDisk size={16} aria-hidden />
              {isNew ? "Tạo địa điểm" : "Lưu thay đổi"}
            </>
          )}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={SECONDARY_BTN}>
          <X size={16} aria-hidden />
          Hủy
        </button>
      </div>
    </form>
  );
}

function LocationsPage() {
  const { state, refresh, setFeedback } = useAdmin();
  const [editing, setEditing] = useState<{ isNew: boolean; draft: Draft } | null>(null);
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function openCreate() {
    setFeedback(null);
    setEditing({ isNew: true, draft: { ...EMPTY_DRAFT, categories: [] } });
  }

  function openEdit(location: Location) {
    setFeedback(null);
    setEditing({ isNew: false, draft: toDraft(location) });
  }

  async function handleSubmit() {
    if (!editing || busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const input = toLocation(editing.draft);
      await saveLocation(input);
      await refresh();
      setFeedback({
        tone: "success",
        message: `Đã lưu địa điểm ${input.name}.`,
      });
      setEditing(null);
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(error, "Không lưu được địa điểm. Vui lòng thử lại."),
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(location: Location) {
    if (busy || deletingId) return;
    if (
      !window.confirm(
        `Xóa địa điểm “${location.name}”? Các đánh giá đã gửi vẫn được giữ lại.`,
      )
    ) {
      return;
    }
    setDeletingId(location.id);
    setFeedback(null);
    try {
      await deleteLocation(location.id);
      await refresh();
      setFeedback({ tone: "success", message: `Đã xóa địa điểm ${location.name}.` });
      if (editing && !editing.isNew && editing.draft.id === location.id) setEditing(null);
    } catch (error) {
      setFeedback({
        tone: "error",
        message: errorMessage(error, "Không xóa được địa điểm. Vui lòng thử lại."),
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Panel
      id="locations"
      title="Quản lý địa điểm"
      icon={MapPin}
      count={state.locations.length}
      description="Thêm, sửa hoặc xóa các địa điểm hiển thị trên bản đồ. Thay đổi được lưu vào cơ sở dữ liệu dùng chung và hiển thị ngay trên ứng dụng chính."
    >
      <div className="space-y-4">
        {editing === null && (
          <button type="button" onClick={openCreate} className={PRIMARY_BTN}>
            <Plus size={16} aria-hidden />
            Thêm địa điểm
          </button>
        )}

        {editing !== null && (
          <LocationForm
            key={editing.isNew ? "new" : editing.draft.id}
            draft={editing.draft}
            isNew={editing.isNew}
            busy={busy}
            onChange={(draft) => setEditing({ ...editing, draft })}
            onCancel={() => setEditing(null)}
            onSubmit={handleSubmit}
          />
        )}

        {state.locations.length === 0 ? (
          <p className="m-0 text-sm text-ink-soft">Chưa có địa điểm nào.</p>
        ) : (
          <ul className="m-0 list-none divide-y divide-line rounded-btn border border-line p-0">
            {state.locations.map((location) => {
              const verification =
                state.verificationOverrides[location.id] ?? location.verification;
              const deleting = deletingId === location.id;
              return (
                <li
                  key={location.id}
                  className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="m-0 text-sm font-semibold break-words text-ink">
                      {location.name}
                    </p>
                    <p className="m-0 text-xs text-ink-soft">
                      {location.id} · {location.district} ·{" "}
                      {location.categories
                        .map((category) => CATEGORIES[category].short)
                        .join(", ")}{" "}
                      · {VERIFICATION[verification].label}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(location)}
                      disabled={busy || deleting}
                      className={SECONDARY_BTN}
                    >
                      <PencilSimple size={16} aria-hidden />
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(location)}
                      disabled={busy || deleting}
                      className={DANGER_BTN}
                    >
                      {deleting ? (
                        <CircleNotch size={16} className="animate-spin" aria-hidden />
                      ) : (
                        <Trash size={16} aria-hidden />
                      )}
                      {deleting ? "Đang xóa…" : "Xóa"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Panel>
  );
}
