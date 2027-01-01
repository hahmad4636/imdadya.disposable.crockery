"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Package,
  ShoppingBag,
  FolderTree,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  FileText,
  LogOut,
  Upload,
  Copy,
  Check,
  Loader2,
  ExternalLink,
  X,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { CATEGORIES, type CategorySlug, type Product } from "@/data/catalog";
import { formatPKR } from "@/lib/format";
import type { OrderStatus } from "@/types/store";
import type { AuthorizedOwner } from "@/lib/auth/owner";

type AdminTab = "products" | "categories" | "orders" | "owners";

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  image: string;
}

interface OwnerRow {
  id: string;
  email: string;
  name: string;
  invited_by: string | null;
  created_at: string;
}

interface InvitationRow {
  id: string;
  email: string;
  name: string;
  invited_by: string;
  status: string;
  expires_at: string;
}

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Dispatched",
  "Delivered",
  "Cancelled",
];

export default function AdminDashboardClient({
  currentOwner,
}: {
  currentOwner: AuthorizedOwner;
}) {
  const router = useRouter();
  const {
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>("products");
  const [signingOut, setSigningOut] = useState(false);

  // Product Form State (Add + Edit)
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Exclude<CategorySlug, "all">>("plates");
  const [retailPrice, setRetailPrice] = useState("500");
  const [wholesalePrice, setWholesalePrice] = useState("4500");
  const [imageUrl, setImageUrl] = useState("/images/disposable-plates.jpg");
  const [material, setMaterial] = useState("Food-Grade Material");
  const [size, setSize] = useState("Standard");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Categories State
  const [categories, setCategories] = useState<CategoryRow[]>(
    CATEGORIES.map((c) => ({
      id: c.slug,
      slug: c.slug,
      name: c.name,
      shortDesc: c.shortDesc,
      image: c.image,
    }))
  );
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("/images/disposable-plates.jpg");
  const [catFormOpen, setCatFormOpen] = useState(false);

  // Owners & Invitations State
  const [owners, setOwners] = useState<OwnerRow[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [maxOwners, setMaxOwners] = useState(5);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.categories) && d.categories.length > 0) {
          setCategories(d.categories);
        }
      })
      .catch(() => {});

    fetch("/api/admin/owners")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.owners)) setOwners(d.owners);
        if (Array.isArray(d?.invitations)) setInvitations(d.invitations);
        if (typeof d?.maxOwners === "number") setMaxOwners(d.maxOwners);
      })
      .catch(() => {});
  }, []);

  const refreshOwners = async () => {
    const res = await fetch("/api/admin/owners");
    if (!res.ok) return;
    const d = await res.json();
    if (Array.isArray(d?.owners)) setOwners(d.owners);
    if (Array.isArray(d?.invitations)) setInvitations(d.invitations);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setSku("");
    setName("");
    setDescription("");
    setCategory("plates");
    setRetailPrice("500");
    setWholesalePrice("4500");
    setImageUrl("/images/disposable-plates.jpg");
    setMaterial("Food-Grade Material");
    setSize("Standard");
    setProductFormOpen(false);
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setSku(p.sku);
    setName(p.name);
    setDescription(
      (p as Product & { description?: string }).description ??
        `Commercial food-grade ${p.name.toLowerCase()} made from ${p.material.toLowerCase()}.`
    );
    setCategory(p.category);
    setRetailPrice(String(p.retailPrice));
    setWholesalePrice(String(p.wholesalePrice));
    setImageUrl(p.image);
    setMaterial(p.material);
    setSize(p.size);
    setProductFormOpen(true);
  };

  const handleImageUpload = async (
    file: File,
    onDone: (url: string) => void
  ) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data?.error || "Image upload failed");
      } else if (data?.url) {
        onDone(data.url);
        showToast("Image uploaded successfully!");
      }
    } catch {
      showToast("Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const catMeta = categories.find((c) => c.slug === category) ?? categories[0];
    const payload = {
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      description: description.trim(),
      category,
      categoryLabel: catMeta?.name ?? "Disposable Plates",
      image: imageUrl.trim() || catMeta?.image || "/images/disposable-plates.jpg",
      retailPrice: Number(retailPrice) || 0,
      retailUnit: "Pack of 50",
      wholesalePrice: Number(wholesalePrice) || 0,
      wholesaleUnit: "Carton of 500",
      wholesaleMinCartons: 2,
      stockQty: 100,
      material: material.trim() || "Food-Grade Material",
      size: size.trim() || "Standard",
      isFeatured: false,
    };

    if (editingProductId) {
      updateProduct(editingProductId, {
        ...payload,
        ...( { description: payload.description } as Partial<Product>),
      });
    } else {
      addProduct(payload);
    }
    resetProductForm();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCategoryId
      ? `/api/admin/categories/${editingCategoryId}`
      : "/api/admin/categories";
    const method = editingCategoryId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName.trim(),
        shortDesc: catDesc.trim(),
        image: catImage.trim() || "/images/disposable-plates.jpg",
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || "Could not save category");
      return;
    }

    if (editingCategoryId) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingCategoryId ? data.category : c))
      );
      showToast("Category updated!");
    } else {
      setCategories((prev) => [...prev, data.category]);
      showToast("Category added!");
    }
    setCatFormOpen(false);
    setEditingCategoryId(null);
    setCatName("");
    setCatDesc("");
  };

  const handleInviteOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError("");
    setGeneratedInviteUrl("");
    setInviteBusy(true);

    try {
      const res = await fetch("/api/admin/owners/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          name: inviteName.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInviteError(data?.error || "Could not send invitation.");
      } else {
        showToast(data?.message || "Invitation created!");
        setGeneratedInviteUrl(data?.inviteUrl ?? "");
        setInviteEmail("");
        setInviteName("");
        await refreshOwners();
      }
    } catch {
      setInviteError("Network error while creating invitation.");
    } finally {
      setInviteBusy(false);
    }
  };

  const handleRevokeInvite = async (id: string) => {
    const res = await fetch(`/api/admin/owners/invite/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Invitation revoked");
      await refreshOwners();
    }
  };

  const copyInviteLink = async () => {
    if (!generatedInviteUrl) return;
    await navigator.clipboard.writeText(generatedInviteUrl);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "products", label: `Products (${products.length})`, icon: <Package className="w-4 h-4" /> },
    { id: "categories", label: `Categories (${categories.length})`, icon: <FolderTree className="w-4 h-4" /> },
    { id: "orders", label: `Orders (${orders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: "owners", label: `Owners (${owners.length}/${maxOwners})`, icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-surface-low">
      {/* Clean Owner Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center font-display font-bold text-lg shrink-0">
              IC
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-lg text-primary leading-none truncate">
                Owner Admin Panel
              </p>
              <p className="text-xs text-on-surface-variant truncate mt-0.5">
                Signed in as <strong>{currentOwner.name}</strong> ({currentOwner.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface hover:border-primary hover:text-primary"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Store
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-secondary text-on-secondary text-xs font-semibold hover:bg-accent cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {signingOut ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap border transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-surface text-on-surface-variant border-outline-variant hover:border-primary/40"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* PRODUCTS TAB */}
        {tab === "products" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl text-on-background">
                Manage Products
              </h2>
              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  setProductFormOpen(true);
                }}
                className="h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#0f3f22] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add New Product
              </button>
            </div>

            {productFormOpen && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-xl border border-primary/40 bg-surface p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-xl text-primary">
                    {editingProductId ? "Edit Product" : "Add New Product"}
                  </h3>
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-low cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      Product Name *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="9-Inch Sugarcane Dinner Plates"
                      className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      SKU Code *
                    </label>
                    <input
                      required
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="IC-PLT-09B"
                      className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as Exclude<CategorySlug, "all">)
                      }
                      className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      Retail Price (PKR) *
                    </label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={retailPrice}
                      onChange={(e) => setRetailPrice(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      Wholesale Carton Price (PKR) *
                    </label>
                    <input
                      required
                      type="number"
                      min="1"
                      value={wholesalePrice}
                      onChange={(e) => setWholesalePrice(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      Material / Size
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={material}
                        onChange={(e) => setMaterial(e.target.value)}
                        placeholder="Material"
                        className="h-10 px-2.5 rounded-lg bg-surface-low border border-outline-variant text-sm"
                      />
                      <input
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                        placeholder="Size"
                        className="h-10 px-2.5 rounded-lg bg-surface-low border border-outline-variant text-sm"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                      Product Description
                    </label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Short clear description for customers..."
                      className="w-full p-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="relative w-16 h-16 rounded-lg border border-outline-variant bg-surface-low overflow-hidden shrink-0">
                      <Image
                        src={imageUrl || "/images/disposable-plates.jpg"}
                        alt="Preview"
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <label className="block text-xs font-semibold text-on-surface-variant">
                        Product Image (Upload JPG/PNG/WebP or paste URL)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="/images/... or https://..."
                          className="flex-1 min-w-[200px] h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                        />
                        <label className="h-10 px-4 rounded-lg border border-primary text-primary text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-primary-container/40 cursor-pointer">
                          {uploadingImage ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4" />
                          )}
                          <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleImageUpload(file, (url) => setImageUrl(url));
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                  >
                    {editingProductId ? "Save Changes" : "Add Product"}
                  </button>
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="h-10 px-4 rounded-lg border border-outline-variant text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Retail (PKR)</th>
                      <th className="px-4 py-3 text-right">Carton (PKR)</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-surface-low/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-lg border border-outline-variant bg-surface-low overflow-hidden shrink-0">
                              <Image
                                src={p.image}
                                alt={p.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-on-background">
                                {p.name}
                              </p>
                              <p className="text-xs font-mono-tabular text-on-surface-variant">
                                {p.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-on-surface-variant">
                          {p.categoryLabel}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                          {formatPKR(p.retailPrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-primary">
                          {formatPKR(p.wholesalePrice)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            aria-label={`Edit ${p.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-primary hover:bg-primary-container/40 cursor-pointer mr-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-surface-low cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {tab === "categories" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl text-on-background">
                Product Categories
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingCategoryId(null);
                  setCatName("");
                  setCatDesc("");
                  setCatImage("/images/disposable-plates.jpg");
                  setCatFormOpen(true);
                }}
                className="h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Category
              </button>
            </div>

            {catFormOpen && (
              <form
                onSubmit={handleSaveCategory}
                className="rounded-xl border border-primary/40 bg-surface p-5 space-y-4"
              >
                <h3 className="font-display font-bold text-xl text-primary">
                  {editingCategoryId ? "Edit Category" : "Add New Category"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Category Name"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                  <input
                    required
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short description"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm sm:col-span-2"
                  />
                  <input
                    value={catImage}
                    onChange={(e) => setCatImage(e.target.value)}
                    placeholder="Image URL"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm sm:col-span-2"
                  />
                  <label className="h-10 px-4 rounded-lg border border-primary text-primary text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, (url) => setCatImage(url));
                      }}
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                  >
                    Save Category
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatFormOpen(false)}
                    className="h-10 px-4 rounded-lg border border-outline-variant text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-xl border border-outline-variant bg-surface overflow-hidden flex flex-col"
                >
                  <div className="relative h-36 bg-surface-low">
                    <Image
                      src={cat.image || "/images/disposable-plates.jpg"}
                      alt={cat.name}
                      fill
                      sizes="300px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-on-background">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {cat.shortDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(cat.id);
                        setCatName(cat.name);
                        setCatDesc(cat.shortDesc);
                        setCatImage(cat.image);
                        setCatFormOpen(true);
                      }}
                      className="h-9 rounded-lg border border-outline-variant text-xs font-semibold text-primary hover:border-primary inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit Category
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === "orders" && (
          <div className="space-y-4">
            <h2 className="font-display font-bold text-2xl text-on-background">
              Customer Orders
            </h2>
            <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">City / Address</th>
                      <th className="px-4 py-3">Order Status</th>
                      <th className="px-4 py-3 text-right">Total (PKR)</th>
                      <th className="px-4 py-3 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-surface-low/50">
                        <td className="px-4 py-3 font-mono-tabular font-bold whitespace-nowrap">
                          {o.orderNumber}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{o.customerName}</p>
                          <p className="text-xs font-mono-tabular text-on-surface-variant">
                            {o.customerPhone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-on-surface-variant max-w-xs">
                          <p className="font-semibold text-on-surface">{o.city}</p>
                          <p className="truncate">{o.shippingAddress}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              updateOrderStatus(o.id, e.target.value as OrderStatus)
                            }
                            className="h-9 px-3 rounded-lg bg-surface-low border border-outline-variant text-xs font-semibold"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-bold text-primary whitespace-nowrap">
                          {formatPKR(o.totalAmount)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Link
                            href={`/invoices/${o.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* OWNERS TAB (Max 5 Authorized Owners) */}
        {tab === "owners" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
                <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
                  <div>
                    <h2 className="font-display font-bold text-xl">
                      Authorized Shop Owners ({owners.length} / {maxOwners})
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      All owners share equal admin permissions and the same store data.
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-outline-variant">
                  {owners.map((o) => (
                    <div
                      key={o.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-sm text-on-background">
                          {o.name}
                          {o.email.toLowerCase() === currentOwner.email.toLowerCase() && (
                            <span className="ml-2 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[10px] font-bold">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-on-surface-variant">{o.email}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary text-[11px] font-semibold">
                        Owner
                      </span>
                    </div>
                  ))}
                  {owners.length === 0 && (
                    <p className="px-5 py-6 text-sm text-on-surface-variant">
                      Signed in as <strong>{currentOwner.email}</strong>.
                    </p>
                  )}
                </div>
              </section>

              {invitations.length > 0 && (
                <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-outline-variant">
                    <h3 className="font-display font-bold text-lg">
                      Pending Invitations
                    </h3>
                  </div>
                  <div className="divide-y divide-outline-variant">
                    {invitations.map((inv) => (
                      <div
                        key={inv.id}
                        className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold">{inv.name}</p>
                          <p className="text-xs text-on-surface-variant">
                            {inv.email} · Expires {inv.expires_at.slice(0, 10)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRevokeInvite(inv.id)}
                          className="text-xs font-semibold text-error hover:underline cursor-pointer"
                        >
                          Revoke
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Invite Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleInviteOwner}
                className="rounded-xl border border-outline-variant bg-surface p-5 sm:p-6 space-y-4"
              >
                <div>
                  <h3 className="font-display font-bold text-xl text-primary">
                    Invite Another Owner
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Only existing owners can invite up to {maxOwners} total shop owners.
                    No public signup is allowed.
                  </p>
                </div>

                {inviteError && (
                  <div className="p-3 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-medium">
                    {inviteError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Owner Full Name *
                  </label>
                  <input
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Muhammad Ali"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Owner Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="partner@gmail.com"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={inviteBusy || owners.length >= maxOwners}
                  className="w-full h-10 rounded-lg bg-secondary text-on-secondary text-sm font-semibold hover:bg-accent disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {inviteBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {owners.length >= maxOwners
                      ? `Limit Reached (${maxOwners}/${maxOwners})`
                      : "Send Secure Invitation"}
                  </span>
                </button>

                {generatedInviteUrl && (
                  <div className="p-3.5 rounded-lg bg-primary-container/50 border border-primary/20 space-y-2">
                    <p className="text-xs font-semibold text-on-primary-container">
                      One-time Invitation Link (valid 7 days):
                    </p>
                    <input
                      readOnly
                      value={generatedInviteUrl}
                      className="w-full h-9 px-2.5 rounded-md bg-surface border border-outline-variant text-[11px] font-mono-tabular"
                    />
                    <button
                      type="button"
                      onClick={copyInviteLink}
                      className="h-8 px-3 rounded-md bg-primary text-on-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedLink ? "Copied!" : "Copy Invite Link"}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
