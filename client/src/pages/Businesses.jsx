import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const emptyForm = {
  name: '',
  category_id: '',
  description: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  is_featured: false,
};

const getApiErrorMessage = (error, fallback) => {
  const responseMessage =
    typeof error.response?.data === 'string'
      ? error.response.data.trim()
      : error.response?.data?.error;

  if (responseMessage) {
    return responseMessage;
  }
  if (!error.response) {
    return 'Cannot reach the API backend. Start it with npm run dev:server.';
  }
  return error.message || fallback;
};

const Businesses = () => {
  const [businesses, setBusinesses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [formData, setFormData] = useState(emptyForm);

  const loadBusinesses = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const { data } = await api.get('/businesses');
      setBusinesses(data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Unable to load businesses.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setCategoryError('');
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (error) {
      setCategoryError(getApiErrorMessage(error, 'Unable to load categories.'));
    }
  }, []);

  useEffect(() => {
    loadBusinesses();
    loadCategories();
  }, [loadBusinesses, loadCategories]);

  const visibleBusinesses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return businesses.filter((business) => {
      const matchesSearch =
        !query ||
        [business.name, business.description, business.address]
          .some((value) => value?.toLocaleLowerCase().includes(query));
      const matchesCategory =
        !categoryFilter || String(business.category_id || '') === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [businesses, categoryFilter, search]);

  const openModal = () => {
    setFormData(emptyForm);
    setFormError('');
    setSuccessMessage('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (!isSaving) {
      setIsModalOpen(false);
      setFormError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = formData.name.trim();

    if (!name) {
      setFormError('Business name is required.');
      return;
    }

    setIsSaving(true);
    setFormError('');
    setSuccessMessage('');

    try {
      const payload = {
        ...formData,
        name,
        category_id: formData.category_id || null,
        description: formData.description.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        website: formData.website.trim(),
        address: formData.address.trim(),
      };
      const { data } = await api.post('/businesses', payload);
      setBusinesses((current) => [data, ...current]);
      setSuccessMessage(`Business "${data.name}" added successfully.`);
      setIsModalOpen(false);
      setFormData(emptyForm);
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to add business.'));
    } finally {
      setIsSaving(false);
    }
  };

  const updateForm = (field) => (event) => {
    const value =
      field === 'is_featured' ? event.target.checked : event.target.value;
    setFormData((current) => ({ ...current, [field]: value }));
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Businesses</h2>
        <button
          type="button"
          onClick={openModal}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
        >
          + Add Business
        </button>
      </div>

      {successMessage && (
        <p role="status" className="mb-4 text-sm text-green-700">
          {successMessage}
        </p>
      )}
      {categoryError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {categoryError}
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search businesses"
          placeholder="Search businesses..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-w-[200px] flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        {isLoading ? (
          <p role="status" className="text-sm text-gray-500">Loading businesses...</p>
        ) : loadError ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-red-600">{loadError}</p>
            <button
              type="button"
              onClick={loadBusinesses}
              className="text-sm font-medium text-primary-700 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : visibleBusinesses.length === 0 ? (
          <p className="text-sm text-gray-500">
            {businesses.length
              ? 'No businesses match your search.'
              : 'No businesses yet. Add one to get started.'}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBusinesses.map((business) => (
              <li
                key={business.id}
                className="rounded-lg border border-gray-100 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-gray-800">{business.name}</h3>
                  {business.is_featured && (
                    <span className="rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-700">
                      Featured
                    </span>
                  )}
                </div>
                {business.category_name && (
                  <p className="mt-1 text-sm text-primary-700">
                    {business.category_name}
                  </p>
                )}
                {business.description && (
                  <p className="mt-2 text-sm text-gray-600">{business.description}</p>
                )}
                {(business.phone || business.email || business.website || business.address) && (
                  <div className="mt-3 space-y-1 text-sm text-gray-500">
                    {business.phone && <p>{business.phone}</p>}
                    {business.email && <p>{business.email}</p>}
                    {business.website && (
                      <a
                        href={business.website}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-primary-700 hover:underline"
                      >
                        Website
                      </a>
                    )}
                    {business.address && <p>{business.address}</p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-business-title"
            className="my-auto w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 id="add-business-title" className="text-lg font-semibold text-gray-900">
              Add Business
            </h3>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="business-name" className="mb-1 block text-sm font-medium text-gray-700">
                  Business Name
                </label>
                <input
                  id="business-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={updateForm('name')}
                  maxLength={150}
                  required
                  autoFocus
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <div>
                <label htmlFor="business-category" className="mb-1 block text-sm font-medium text-gray-700">
                  Category
                </label>
                <select
                  id="business-category"
                  value={formData.category_id}
                  onChange={updateForm('category_id')}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={String(category.id)}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="business-phone" className="mb-1 block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    id="business-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={updateForm('phone')}
                    maxLength={50}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label htmlFor="business-email" className="mb-1 block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    id="business-email"
                    type="email"
                    value={formData.email}
                    onChange={updateForm('email')}
                    maxLength={254}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="business-website" className="mb-1 block text-sm font-medium text-gray-700">
                  Website
                </label>
                <input
                  id="business-website"
                  type="url"
                  value={formData.website}
                  onChange={updateForm('website')}
                  maxLength={2048}
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <div>
                <label htmlFor="business-address" className="mb-1 block text-sm font-medium text-gray-700">
                  Address
                </label>
                <input
                  id="business-address"
                  type="text"
                  value={formData.address}
                  onChange={updateForm('address')}
                  maxLength={500}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <div>
                <label htmlFor="business-description" className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="business-description"
                  value={formData.description}
                  onChange={updateForm('description')}
                  rows={3}
                  maxLength={2000}
                  className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={formData.is_featured}
                  onChange={updateForm('is_featured')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Featured business
              </label>

              {formError && (
                <p role="alert" className="text-sm text-red-600">{formError}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
                >
                  {isSaving ? 'Adding...' : 'Add Business'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Businesses;
