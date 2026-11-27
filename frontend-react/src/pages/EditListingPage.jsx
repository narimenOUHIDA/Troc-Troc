import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getListingById, updateListing } from "../api/listings";
import { getCategories } from "../api/categories";
import { useAuth } from "../contexts/AuthContext";

import Header from "../components/Header";
import Footer from "../components/Footer";

import "./CreateListingPage.css";

function EditListingPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const {
        user: currentUser,
        isPending: isPendingAuth
    } = useAuth();

    const {
        data: listing,
        isPending: isPendingListing,
        isError: isErrorListing,
        error: listingError
    } = useQuery({
        queryKey: ["listingDetails", id],
        queryFn: () => getListingById(id),
    });

    const {
        data: categories,
        isPending: isPendingCategories,
        isError: isErrorCategories,
        error: categoriesError
    } = useQuery({
        queryKey: ["categories"],
        queryFn: getCategories,
    });

    const {
        mutate: saveListing,
        isPending: isSaving,
        isError: isSaveError,
        error: saveError
    } = useMutation({
        mutationFn: (listingData) => updateListing(id, listingData),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["listingDetails", id],
            });

            await queryClient.invalidateQueries({
                queryKey: ["listings"],
            });

            navigate(`/annonces/${id}`);
        },
    });

    if (isPendingListing || isPendingCategories || isPendingAuth) {
        return <p>Chargement...</p>;
    }

    if (isErrorListing) {
        return <p>Erreur : {listingError.message}</p>;
    }

    if (isErrorCategories) {
        return <p>Erreur : {categoriesError.message}</p>;
    }

    if (!listing) {
        return <p>Annonce introuvable.</p>;
    }

    // Vérifier le propriétaire
    // Si /auth/me renvoie { data: user }, adapter currentUser.
    const isOwner =
        currentUser != null &&
        String(currentUser.id) === String(listing.user.id);

    if (!isOwner) {
        return <p>Vous n'êtes pas autorisé à modifier cette annonce.</p>;
    }

    function handleSubmit(event) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        const listingData = {
            title: formData.get("title").trim(),
            categoryId: Number(formData.get("categoryId")),
            price: Number(formData.get("price")),
            description: formData.get("description").trim(),
        };

        saveListing(listingData);
    }

    return (
        <>
            <Header />

            <main className="create-listing-page">
                <div className="create-listing-container">

                    <nav className="create-breadcrumb">
                        <Link to="/">Accueil</Link>
                        <span>/</span>
                        <Link to={`/annonces/${id}`}>Annonce</Link>
                        <span>/</span>
                        <strong>Modifier</strong>
                    </nav>

                    <div className="create-page-heading">
                        <h1>Modifier mon annonce</h1>
                        <p>
                            Modifiez les informations de votre annonce.
                        </p>
                    </div>

                    <div className="create-listing-layout">
                        <section className="create-form-column">

                            <form
                                className="create-listing-form"
                                onSubmit={handleSubmit}
                            >
                                <div className="create-field">
                                    <label htmlFor="listing-title">
                                        Titre de l'annonce
                                    </label>

                                    <input
                                        id="listing-title"
                                        name="title"
                                        type="text"
                                        defaultValue={listing.title}
                                        required
                                    />
                                </div>

                                <div className="create-field">
                                    <label htmlFor="listing-category">
                                        Catégorie
                                    </label>

                                    <select
                                        id="listing-category"
                                        name="categoryId"
                                        defaultValue={
                                            listing.categoryId ??
                                            listing.category?.id
                                        }
                                        required
                                    >
                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="create-field">
                                    <label htmlFor="listing-price">
                                        Prix
                                    </label>

                                    <div className="create-price-input">
                                        <input
                                            id="listing-price"
                                            name="price"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            defaultValue={listing.price}
                                            required
                                        />
                                        <span>€</span>
                                    </div>
                                </div>

                                <div className="create-field">
                                    <label htmlFor="listing-description">
                                        Description
                                    </label>

                                    <textarea
                                        id="listing-description"
                                        name="description"
                                        rows="6"
                                        maxLength={1000}
                                        defaultValue={listing.description}
                                        required
                                    />
                                </div>

                                {isSaveError && (
                                    <p role="alert" className="edit-error">
                                        {saveError.message}
                                    </p>
                                )}

                                <div className="create-form-actions">
                                    <button
                                        type="submit"
                                        className="create-publish-button"
                                        disabled={isSaving}
                                    >
                                        {isSaving
                                            ? "Enregistrement..."
                                            : "Enregistrer les modifications"}
                                    </button>

                                    <button
                                        type="button"
                                        className="create-draft-button"
                                        onClick={() =>
                                            navigate(`/annonces/${id}`)
                                        }
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </form>

                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}

export default EditListingPage;