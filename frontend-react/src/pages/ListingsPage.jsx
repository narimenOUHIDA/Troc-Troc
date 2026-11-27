
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import ListingCard from '../components/ListingCard';
import SearchBar from '../components/SearchBar';

import { useQuery } from '@tanstack/react-query';
import { getListings } from '../api/listings';
import { getCategories } from '../api/categories';
import { getImageUrl } from '../utils/getImageUrl';


import './ListingsPage.css';

function ListingsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get('q') || '');
    const [postalCode, setPostalCode] = useState(
        searchParams.get('postalCode') || '69001'
    );

    const activePostalCode = searchParams.get('postalCode') || '69001';
    const activeSearch = searchParams.get('q') || '';
    const activeCategoryId = searchParams.get('categoryId') || '';

    const { data, isPending, isError, error } = useQuery({
        queryKey: [
            'listings',
            activePostalCode,
            activeSearch,
            activeCategoryId,
        ],
        queryFn: () => getListings({
            postalCode: activePostalCode,
            search: activeSearch,
            categoryId: activeCategoryId,
        }),
    });

    const { data: categories, isPending: isPendingCat, isError: isErrorCat, error: errorCat } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
    });

    function handleSearch() {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);

            if (query.trim()) {
                next.set('q', query.trim());
            } else {
                next.delete('q');
            }

            return next;
        });
    }

    function handleFilter() {
        if (!/^\d{5}$/.test(postalCode)) {
            alert("Veuillez saisir un code postal à 5 chiffres.");
            return;
        }

        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);

            next.set('postalCode', postalCode);

            return next;
        });
    }

    function handleResetFilters() {
        setPostalCode('69001');
        setQuery('');
        setSearchParams({});
    }
    return (
        <>
            <Header />

            <main className="listings-page">
                <div className="listings-container">

                    {/* En-tête de la page */}
                    <div className="listings-heading">
                        <h1>Toutes les annonces</h1>

                        <div className="listings-location">
                            <span>⌖</span>

                            <label htmlFor="postal-code">
                                Code postal :
                            </label>

                            <input
                                id="postal-code"
                                type="text"
                                inputMode="numeric"
                                maxLength={5}
                                value={postalCode}
                                onChange={(e) => setPostalCode(e.target.value)}
                                placeholder="69001"
                            />
                        </div>
                    </div>

                    {/* Recherche et tri */}
                    <div className="listings-toolbar">
                        <div className="listings-search">
                            <SearchBar
                                query={query}
                                setQuery={setQuery}
                                onClick={handleSearch}
                            />
                        </div>

                        <div className="listings-sort">
                            <label htmlFor="sort-listings">
                                Trier :
                            </label>

                            <select id="sort-listings" defaultValue="recent">
                                <option value="recent">Plus récentes</option>
                                <option value="price-asc">Prix croissant</option>
                                <option value="price-desc">Prix décroissant</option>
                            </select>
                        </div>
                    </div>

                    {/* Filtres actifs : affichage provisoire */}
                    <div className="active-filters">
                        {activeCategoryId && (
                            <span className="filter-chip">
                                {categories?.find(
                                    (category) =>
                                        String(category.id) === activeCategoryId
                                )?.name || 'Catégorie sélectionnée'}
                            </span>
                        )}

                        <button
                            type="button"
                            className="reset-filters"
                            onClick={handleResetFilters}
                        >
                            Réinitialiser les filtres
                        </button>
                    </div>

                    {/* Contenu principal */}
                    <div className="listings-layout">

                        {/* Barre latérale */}
                        <aside className="filters-sidebar">
                            <h2>Filtres</h2>

                            <div className="filter-section">
                                <h3>Catégories</h3>
                                {categories?.map((category) =>
                                    <label key={category.id} className="filter-option">
                                        <input
                                            type="checkbox"
                                            checked={activeCategoryId === String(category.id)}
                                            onChange={() => {
                                                const categoryId = String(category.id);

                                                setSearchParams((previous) => {
                                                    const next = new URLSearchParams(previous);

                                                    if (next.get('categoryId') === categoryId) {
                                                        // Catégorie décochée : supprimer le filtre
                                                        next.delete('categoryId');
                                                    } else {
                                                        // Catégorie cochée : appliquer le filtre
                                                        next.set('categoryId', categoryId);
                                                    }

                                                    return next;
                                                });
                                            }}
                                        />
                                        <span>{category.name}</span>
                                    </label>
                                )}
                            </div>

                            <div className="filter-section">
                                <h3>Prix (€)</h3>

                                <div className="price-fields">
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        aria-label="Prix minimum"
                                    />

                                    <input
                                        type="number"
                                        placeholder="Max"
                                        aria-label="Prix maximum"
                                    />
                                </div>
                            </div>
                            <p className="distance-label">
                                Rayon fixe : 50 km
                            </p>
                            <button
                                onClick={handleFilter}
                                type="button"
                                className="apply-filters"
                            >
                                Filtrer
                            </button>
                        </aside>

                        {/* Annonces */}
                        <section
                            className="listings-results"
                            aria-label="Résultats des annonces"
                        >
                            <div className="listings-grid">
                                {data?.map((listing) => (
                                    <ListingCard
                                        key={listing.id}
                                        id={listing.id}
                                        imageUrl={getImageUrl(listing.photos?.[0]?.url)}
                                        title={listing.title}
                                        price={listing.price}
                                        user={listing.user.firstName}
                                    />
                                ))}
                            </div>

                            {data?.length === 0 && (
                                <p className="listings-empty">
                                    Aucune annonce trouvée.
                                </p>
                            )}

                            {/* Pagination visuelle */}
                            <nav
                                className="listings-pagination"
                                aria-label="Pagination des annonces"
                            >
                                <button type="button">‹</button>
                                <button
                                    type="button"
                                    className="current-page"
                                    aria-current="page"
                                >
                                    1
                                </button>
                                <button type="button">2</button>
                                <button type="button">3</button>
                                <span>…</span>
                                <button type="button">12</button>
                                <button type="button">›</button>
                            </nav>
                        </section>
                    </div>
                </div>
            </main>
        </>
    );
}

export default ListingsPage;
