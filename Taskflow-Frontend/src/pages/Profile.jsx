import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api, fileUrl } from "../api/api";
import { Button, ErrorMsg } from "../components/ui";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

export default function Profile() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [imageFile, setImageFile] = useState(null);   
  const [preview, setPreview] = useState("");        
  const [removePhoto, setRemovePhoto] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [inputKey, setInputKey] = useState(0);       

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  if (!user) return null;

  const currentImage = removePhoto ? "" : preview || fileUrl(user.avatarUrl);
  const showImage = currentImage && !imageError;
  const hasPhoto = !removePhoto && (preview || user.avatarUrl);

  const resetPicture = () => {
    setImageFile(null);
    setPreview("");
    setRemovePhoto(false);
    setImageError(false);
    setInputKey((k) => k + 1);
  };

  const handleEdit = () => {
    setName(user.name || "");
    resetPicture();
    setEditing(true);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setName(user.name || "");
    resetPicture();
    setEditing(false);
    setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      setInputKey((k) => k + 1);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2 MB.");
      setInputKey((k) => k + 1);
      return;
    }

    setError("");
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setRemovePhoto(false);
    setImageError(false);
  };

  const handleRemovePhoto = () => {
    setImageFile(null);
    setPreview("");
    setRemovePhoto(true);
    setImageError(false);
    setInputKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing) return;  

    setError("");
    setSuccess("");

    const trimmed = name.trim();
    if (!trimmed) {
      setError("Full name is required.");
      return;
    }

    const formData = new FormData();
    formData.append("name", trimmed);
    if (imageFile) formData.append("avatar", imageFile);
    else if (removePhoto) formData.append("removeAvatar", "true");

    setBusy(true);
    try {
      const updatedUser = await api.updateMe(formData);
      updateProfile(updatedUser);
      setName(updatedUser.name || trimmed);
      resetPicture();
      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-6 md:gap-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#005C55]">
            Account settings
          </span>

          <h1 className="text-3xl font-semibold tracking-tight text-[#181C1C] md:text-[40px] md:leading-[46px]">
            My Profile
          </h1>

          <p className="text-sm text-[#466460]">
            Manage your personal information and account details.
          </p>
        </div>
      </section>

      {error && <ErrorMsg message={error} />}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
        >
          {success}
        </div>
      )}

      <section aria-label="Personal Information">
        <article className="overflow-hidden rounded-2xl border border-[#BDC9C6]/70 bg-white shadow-sm">
          <header className="flex flex-col gap-1 border-b border-[#BDC9C6]/40 p-6 md:p-7">
            <h2 className="text-lg font-semibold text-[#181C1C]">
              Personal Information
            </h2>

            <p className="text-xs text-[#466460]">
              Your basic account information.
            </p>
          </header>

          <div className="flex flex-wrap items-center gap-4 border-b border-[#BDC9C6]/40 bg-[#F1F4F3]/70 px-6 py-5 md:px-7">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#BDC9C6]/60 bg-[#C5E6E1] text-xl font-bold text-[#005C55] shadow-sm">
              {showImage ? (
                <img
                  src={currentImage}
                  alt="Profile picture"
                  className="h-full w-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                getInitials(name || user.name)
              )}
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold text-[#181C1C]">
                {user.name}
              </h3>

              <p className="text-sm text-[#466460]">
                {user.email}
              </p>

              <div className="mt-1">
                <span className="inline-flex items-center rounded-full bg-[#C5E6E1] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#466460]">
                  TaskFlow Member
                </span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 p-6 md:gap-7 md:p-7"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#181C1C]">
                  Full Name
                </span>

                <input
                  id="profile-full-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  readOnly={!editing}
                  disabled={busy}
                  placeholder="Enter your full name"
                  className={`w-full rounded-lg border border-[#BDC9C6]/70 px-4 py-3 text-sm text-[#181C1C] outline-none transition ${
                    editing
                      ? "bg-white focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]"
                      : "bg-[#F1F4F3] focus:border-[#005C55]"
                  }`}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#181C1C]">
                  Email Address
                </span>

                <input
                  type="email"
                  value={user.email || ""}
                  disabled
                  className="w-full cursor-not-allowed rounded-lg border border-[#BDC9C6]/70 bg-[#F1F4F3] px-4 py-3 text-sm text-[#81938F]"
                />

                <span className="text-xs text-[#466460]">
                  Email address cannot be changed here.
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="profile-picture" className="text-xs font-semibold text-[#181C1C]">
                Profile Picture
              </label>

              <input
                key={inputKey}
                id="profile-picture"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                disabled={!editing || busy}
                className="w-full rounded-lg border border-[#BDC9C6]/70 p-3 text-sm disabled:cursor-not-allowed disabled:bg-[#F1F4F3]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#466460]">
                  JPG, PNG or WebP. Maximum size: 2 MB.
                </span>

                {editing && hasPhoto && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={busy}
                    className="text-xs font-semibold text-red-700 underline"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-[#BDC9C6]/40 pt-5">
              {editing && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={handleCancel}
                  className="rounded-full border-[#BDC9C6] px-6 py-2.5 text-[#466460]"
                >
                  Cancel
                </Button>
              )}

              {editing ? (
                <Button
                  key="save"
                  type="submit"
                  disabled={busy}
                  className="rounded-full bg-[#005C55] px-6 py-2.5 text-white hover:bg-[#0F766E]"
                >
                  {busy ? "Saving..." : "Save Changes"}
                </Button>
              ) : (
                <Button
                  key="edit"
                  type="button"
                  onClick={handleEdit}
                  className="rounded-full bg-[#005C55] px-6 py-2.5 text-white hover:bg-[#0F766E]"
                >
                  Edit Profile
                </Button>
              )}
            </footer>
          </form>
        </article>
      </section>
    </div>
  );
}