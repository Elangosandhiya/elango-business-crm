import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

const getApiErrorMessage = (error, fallback) => {
  const responseMessage =
    typeof error.response?.data === 'string'
      ? error.response.data.trim()
      : error.response?.data?.error;

  if (responseMessage) {
    return responseMessage;
  }
  if (error.response?.status >= 500) {
    return 'The Vite proxy cannot reach the backend. Start it with npm run dev:server from the project root.';
  }
  if (!error.response) {
    return 'Cannot reach the API backend. Start it with npm run dev:server.';
  }
  return error.message || fallback;
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Unable to load categories.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openModal = (category = null) => {
    setEditingCategory(category);
    setFormData({
      name: category?.name || '',
      description: category?.description || '',
    });
    setFormError('');
    setActionError('');
    setSuccessMessage('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (!isSaving) {
      setIsModalOpen(false);
      setEditingCategory(null);
      setFormError('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = formData.name.trim();

    if (!name) {
      setFormError('Category name is required.');
      return;
    }

    setIsSaving(true);
    setFormError('');

    try {
      const payload = {
        name,
        description: formData.description.trim(),
      };
      const { data } = editingCategory
        ? await api.put(`/categories/${editingCategory.id}`, payload)
        : await api.post('/categories', payload);
      setLoadError('');
      setCategories((current) => {
        const updated = editingCategory
          ? current.map((category) =>
              category.id === data.id ? data : category
            )
          : [...current, data];
        return updated.sort((a, b) => a.name.localeCompare(b.name));
      });
      setSuccessMessage(
        `Category "${data.name}" ${editingCategory ? 'updated' : 'added'} successfully.`
      );
      setIsModalOpen(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '' });
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          editingCategory ? 'Unable to update category.' : 'Unable to add category.'
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    setDeletingId(category.id);
    setActionError('');
    setSuccessMessage('');

    try {
      await api.delete(`/categories/${category.id}`);
      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      );
      setSuccessMessage(`Category "${category.name}" deleted successfully.`);
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'Unable to delete category.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Categories</h2>
        <button
          type="button"
          onClick={() => openModal()}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
        >
          + Add Category
        </button>
      </div>

      {successMessage && (
        <p role="status" className="mb-4 text-sm text-green-700">
          {successMessage}
        </p>
      )}
      {actionError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {actionError}
        </p>
      )}

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        {isLoading ? (
          <p role="status" className="text-sm text-gray-500">Loading categories...</p>
        ) : loadError ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-red-600">{loadError}</p>
            <button
              type="button"
              onClick={loadCategories}
              className="text-sm font-medium text-primary-700 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <p className="text-sm text-gray-500">
            No categories yet. Add one to get started.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li
                key={category.id}
                className="rounded-lg border border-gray-100 p-4"
              >
                <h3 className="font-semibold text-gray-800">{category.name}</h3>
                {category.description && (
                  <p className="mt-1 text-sm text-gray-500">{category.description}</p>
                )}
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => openModal(category)}
                    className="text-sm font-medium text-primary-700 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(category)}
                    disabled={deletingId === category.id}
                    className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
                  >
                    {deletingId === category.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-category-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 id="add-category-title" className="text-lg font-semibold text-gray-900">
              {editingCategory ? 'Edit Category' : 'Add Category'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="category-name" className="mb-1 block text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  id="category-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, name: event.target.value }))
                  }
                  maxLength={100}
                  required
                  autoFocus
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <div>
                <label htmlFor="category-description" className="mb-1 block text-sm font-medium text-gray-700">
                  Description <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <textarea
                  id="category-description"
                  name="description"
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, description: event.target.value }))
                  }
                  rows={3}
                  className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-600">
                  {formError}
                </p>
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
                  {isSaving
                    ? editingCategory
                      ? 'Saving...'
                      : 'Adding...'
                    : editingCategory
                      ? 'Save Changes'
                      : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
