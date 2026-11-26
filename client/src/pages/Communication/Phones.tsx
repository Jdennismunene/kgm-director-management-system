import { useMemo, useState } from "react";
import {
  Phone,
  Search,
  Plus,
  Users,
  UserRound,
  Pencil,
  Trash2,
  Eye,
  X,
  PhoneCall,
  Filter,
  ContactRound,
  Building2,
  CheckCircle,
} from "lucide-react";

// =====================================================
// TYPES
// =====================================================

type ContactCategory = "Line Pastor" | "SJD";

interface PhoneContact {
  id: number;
  name: string;
  phone: string;
  branch: string;
  category: ContactCategory;
  role: string;
}

// =====================================================
// OPTIONS
// =====================================================

const branches = [
  "Main Church",
  "Shiloh Worship Center",
  "Ukombozi Restoration Center",
];

const categories: ContactCategory[] = ["Line Pastor", "SJD"];

// =====================================================
// SAMPLE CONTACTS
// =====================================================

const initialContacts: PhoneContact[] = [
  {
    id: 1,
    name: "John Mwangi",
    phone: "0712345678",
    branch: "Main Church",
    category: "Line Pastor",
    role: "Line Pastor",
  },
  {
    id: 2,
    name: "Mary Wanjiku",
    phone: "0723456789",
    branch: "Shiloh Worship Center",
    category: "Line Pastor",
    role: "Line Pastor",
  },
  {
    id: 3,
    name: "Peter Kamau",
    phone: "0734567890",
    branch: "Ukombozi Restoration Center",
    category: "SJD",
    role: "SJD Contact",
  },
  {
    id: 4,
    name: "Grace Njeri",
    phone: "0745678901",
    branch: "Main Church",
    category: "SJD",
    role: "SJD Contact",
  },
];

// =====================================================
// CONTACT FORM TYPE
// =====================================================

interface ContactForm {
  name: string;
  phone: string;
  branch: string;
  category: ContactCategory;
  role: string;
}

const emptyForm: ContactForm = {
  name: "",
  phone: "",
  branch: "Main Church",
  category: "Line Pastor",
  role: "",
};

// =====================================================
// MAIN PHONES PAGE
// =====================================================

const Phones = () => {
  const [contacts, setContacts] = useState<PhoneContact[]>(initialContacts);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    "All Contacts" | ContactCategory
  >("All Contacts");

  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<PhoneContact | null>(
    null,
  );

  const [viewContact, setViewContact] = useState<PhoneContact | null>(null);

  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [formError, setFormError] = useState("");

  // =====================================================
  // FILTER CONTACTS
  // =====================================================

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const matchesCategory =
        activeCategory === "All Contacts" ||
        contact.category === activeCategory;

      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        contact.name.toLowerCase().includes(searchValue) ||
        contact.phone.toLowerCase().includes(searchValue) ||
        contact.branch.toLowerCase().includes(searchValue) ||
        contact.category.toLowerCase().includes(searchValue);

      return matchesCategory && matchesSearch;
    });
  }, [contacts, activeCategory, search]);

  // =====================================================
  // SUMMARY COUNTS
  // =====================================================

  const totalContacts = contacts.length;

  const linePastorCount = contacts.filter(
    (contact) => contact.category === "Line Pastor",
  ).length;

  const sjdCount = contacts.filter(
    (contact) => contact.category === "SJD",
  ).length;

  // =====================================================
  // OPEN ADD MODAL
  // =====================================================

  const openAddModal = () => {
    setEditingContact(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  // =====================================================
  // OPEN EDIT MODAL
  // =====================================================

  const openEditModal = (contact: PhoneContact) => {
    setEditingContact(contact);

    setForm({
      name: contact.name,
      phone: contact.phone,
      branch: contact.branch,
      category: contact.category,
      role: contact.role,
    });

    setFormError("");
    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const closeModal = () => {
    setShowModal(false);
    setEditingContact(null);
    setForm(emptyForm);
    setFormError("");
  };

  // =====================================================
  // SAVE CONTACT
  // =====================================================

  const handleSaveContact = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = form.name.trim();
    const phone = form.phone.trim();
    const role = form.role.trim();

    if (!name || !phone || !role) {
      setFormError("Please fill in all required fields.");
      return;
    }

    const phoneExists = contacts.some(
      (contact) => contact.phone === phone && contact.id !== editingContact?.id,
    );

    if (phoneExists) {
      setFormError("This phone number already exists.");
      return;
    }

    if (editingContact) {
      setContacts((previous) =>
        previous.map((contact) =>
          contact.id === editingContact.id
            ? {
                ...contact,
                ...form,
                name,
                phone,
                role,
              }
            : contact,
        ),
      );
    } else {
      const newContact: PhoneContact = {
        id: Date.now(),
        ...form,
        name,
        phone,
        role,
      };

      setContacts((previous) => [newContact, ...previous]);
    }

    closeModal();
  };

  // =====================================================
  // DELETE CONTACT
  // =====================================================

  const handleDeleteContact = (contact: PhoneContact) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${contact.name}?`,
    );

    if (!confirmed) return;

    setContacts((previous) =>
      previous.filter((item) => item.id !== contact.id),
    );

    if (viewContact?.id === contact.id) {
      setViewContact(null);
    }
  };

  // =====================================================
  // CATEGORY STYLE
  // =====================================================

  const getCategoryStyle = (category: ContactCategory) => {
    return category === "Line Pastor"
      ? "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300"
      : "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300";
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 p-4 sm:p-6 lg:p-8">
      {/* =================================================
          PAGE HEADER
      ================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-[#344C4B] dark:bg-teal-700 flex items-center justify-center text-white">
              <Phone size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Phone Contacts
              </h1>

              <p className="text-sm text-gray-500 dark:text-slate-400">
                Manage Line Pastor and SJD contacts
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="
            inline-flex items-center justify-center gap-2
            rounded-xl px-5 py-3
            bg-[#344C4B] hover:bg-[#0f766e]
            dark:bg-teal-700 dark:hover:bg-teal-600
            text-white text-sm font-semibold
            shadow-sm transition-colors
          "
        >
          <Plus size={18} />
          Add Contact
        </button>
      </div>

      {/* =================================================
          SUMMARY CARDS
      ================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {/* Total Contacts */}

        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Total Contacts
              </p>

              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                {totalContacts}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 flex items-center justify-center">
              <Users size={23} />
            </div>
          </div>
        </div>

        {/* Line Pastor */}

        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Line Pastor
              </p>

              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                {linePastorCount}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-300 flex items-center justify-center">
              <UserRound size={23} />
            </div>
          </div>
        </div>

        {/* SJD */}

        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-slate-400">SJD</p>

              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                {sjdCount}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-500/15 text-teal-600 dark:text-teal-300 flex items-center justify-center">
              <ContactRound size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          CONTACTS SECTION
      ================================================== */}

      <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        {/* Section Header */}

        <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-slate-700">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                Contact Directory
              </h2>

              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                View and manage communication contacts
              </p>
            </div>

            {/* Search */}

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, phone or branch..."
                className="
                  w-full rounded-xl
                  border border-gray-200 dark:border-slate-600
                  bg-gray-50 dark:bg-slate-900
                  pl-10 pr-4 py-3
                  text-sm text-gray-800 dark:text-white
                  placeholder:text-gray-400
                  outline-none
                  focus:border-teal-600
                  focus:ring-2 focus:ring-teal-600/10
                "
              />
            </div>
          </div>

          {/* Category Filters */}

          <div className="flex flex-wrap items-center gap-2 mt-5">
            <div className="flex items-center gap-2 text-gray-400 mr-1">
              <Filter size={16} />
              <span className="text-xs font-medium">Category</span>
            </div>

            {(["All Contacts", ...categories] as const).map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`
                    rounded-lg px-4 py-2
                    text-xs sm:text-sm font-medium
                    transition-colors
                    ${
                      isActive
                        ? "bg-[#344C4B] dark:bg-teal-700 text-white"
                        : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600"
                    }
                  `}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* =================================================
            CONTACT TABLE
        ================================================== */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 text-left">
            <thead className="bg-gray-50 dark:bg-slate-900/60">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  Contact
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  Phone Number
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  Branch
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  Category
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredContacts.map((contact) => (
                <tr
                  key={contact.id}
                  className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors"
                >
                  {/* Contact */}

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#DFE0C3] dark:bg-teal-700/30 text-[#344C4B] dark:text-teal-300 flex items-center justify-center font-semibold text-sm shrink-0">
                        {contact.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800 dark:text-white">
                          {contact.name}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                          {contact.role}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Phone */}

                  <td className="px-6 py-4">
                    <a
                      href={`tel:${contact.phone}`}
                      className="text-sm font-medium text-gray-700 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400"
                    >
                      {contact.phone}
                    </a>
                  </td>

                  {/* Branch */}

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                      <Building2 size={15} className="text-gray-400 shrink-0" />
                      {contact.branch}
                    </div>
                  </td>

                  {/* Category */}

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${getCategoryStyle(contact.category)}`}
                    >
                      {contact.category}
                    </span>
                  </td>

                  {/* Actions */}

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setViewContact(contact)}
                        title="View contact"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10 dark:hover:text-blue-400 transition-colors"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(contact)}
                        title="Edit contact"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10 dark:hover:text-amber-400 transition-colors"
                      >
                        <Pencil size={16} />
                      </button>

                      <a
                        href={`tel:${contact.phone}`}
                        title="Call contact"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-500/10 dark:hover:text-teal-400 transition-colors"
                      >
                        <PhoneCall size={16} />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteContact(contact)}
                        title="Delete contact"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}

              {filteredContacts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center text-gray-400 mb-4">
                        <Phone size={24} />
                      </div>

                      <h3 className="text-sm font-semibold text-gray-700 dark:text-white">
                        No contacts found
                      </h3>

                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">
                        Try another search or add a new contact.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* =================================================
            TABLE FOOTER
        ================================================== */}

        <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Showing{" "}
            <span className="font-semibold text-gray-700 dark:text-slate-300">
              {filteredContacts.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700 dark:text-slate-300">
              {totalContacts}
            </span>{" "}
            contacts
          </p>

          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
            <CheckCircle
              size={14}
              className="text-teal-600 dark:text-teal-400"
            />
            Contact directory
          </div>
        </div>
      </div>

      {/* =================================================
          ADD / EDIT CONTACT MODAL
      ================================================== */}

      {showModal && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="w-full max-w-lg max-h-[calc(100dvh-24px)] sm:max-h-[calc(100dvh-40px)] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}

            <div className="flex items-center justify-between px-5 sm:px-6 py-5 border-b border-gray-100 dark:border-slate-700 shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                  {editingContact ? "Edit Contact" : "Add Phone Contact"}
                </h2>

                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                  Enter the contact details below
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}

            <form
              onSubmit={handleSaveContact}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4">
                {/* Name */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    placeholder="Enter full name"
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 px-4 py-3 text-sm text-gray-800 dark:text-white outline-none focus:border-teal-600"
                    required
                  />
                </div>

                {/* Phone */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    placeholder="e.g. 0712345678"
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 px-4 py-3 text-sm text-gray-800 dark:text-white outline-none focus:border-teal-600"
                    required
                  />
                </div>

                {/* Branch */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Branch <span className="text-red-500">*</span>
                  </label>

                  <select
                    value={form.branch}
                    onChange={(event) =>
                      setForm({ ...form, branch: event.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 px-4 py-3 text-sm text-gray-800 dark:text-white outline-none focus:border-teal-600"
                  >
                    {branches.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>

                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category: event.target.value as ContactCategory,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 px-4 py-3 text-sm text-gray-800 dark:text-white outline-none focus:border-teal-600"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Role */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    Position / Role <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    value={form.role}
                    onChange={(event) =>
                      setForm({ ...form, role: event.target.value })
                    }
                    placeholder="e.g. Line Pastor, SJD Coordinator"
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 px-4 py-3 text-sm text-gray-800 dark:text-white outline-none focus:border-teal-600"
                    required
                  />
                </div>

                {/* Error */}

                {formError && (
                  <div className="rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                    {formError}
                  </div>
                )}
              </div>

              {/* Modal Footer */}

              <div className="shrink-0 flex items-center justify-end gap-3 px-5 sm:px-6 py-4 border-t border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl px-5 py-3 bg-[#344C4B] hover:bg-[#0f766e] dark:bg-teal-700 dark:hover:bg-teal-600 text-white text-sm font-semibold transition-colors"
                >
                  {editingContact ? "Save Changes" : "Add Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          VIEW CONTACT MODAL
      ================================================== */}

      {viewContact && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-700">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                Contact Details
              </h2>

              <button
                type="button"
                onClick={() => setViewContact(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700"
                aria-label="Close contact details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#DFE0C3] dark:bg-teal-700/30 text-[#344C4B] dark:text-teal-300 flex items-center justify-center text-xl font-bold mb-3">
                  {viewContact.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                  {viewContact.name}
                </h3>

                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                  {viewContact.role}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getCategoryStyle(viewContact.category)}`}
                >
                  {viewContact.category}
                </span>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-gray-50 dark:bg-slate-900 p-4">
                  <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">
                    Phone Number
                  </p>

                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    {viewContact.phone}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 dark:bg-slate-900 p-4">
                  <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">
                    Branch
                  </p>

                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    {viewContact.branch}
                  </p>
                </div>
              </div>

              <a
                href={`tel:${viewContact.phone}`}
                className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl bg-[#344C4B] hover:bg-[#0f766e] dark:bg-teal-700 dark:hover:bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition-colors"
              >
                <PhoneCall size={17} />
                Call Contact
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Phones;
