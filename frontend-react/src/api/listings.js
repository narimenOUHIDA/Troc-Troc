// Ce fichier a la responsabilité de récupérer les annonces depuis mon back-end

export async function getListings({ postalCode, search, categoryId } = {}) {
    const params = new URLSearchParams();

    if (postalCode) {
        params.set("postalCode", postalCode);
    }

    if (search) {
        params.set("search", search);
    }

    if (categoryId) {
        params.set("categoryId", categoryId);
    }

    const queryString = params.toString();

    const url = `http://localhost:3000/api/v1/annonces${queryString ? `?${queryString}` : ""
        }`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Statut de réponse : ${response.status}`);
    }

    const result = await response.json();
    return result.data;
}

export async function getListingById(id) {
    const url = `http://localhost:3000/api/v1/annonces/${id}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Status de réponse: ${response.status}`);
    }

    const result = await response.json();
    return result.data;
}

export async function createListing(listingData) {
    const token = localStorage.getItem("token");

    const response = await fetch(
        "http://localhost:3000/api/v1/annonces",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(listingData),
        }
    );


    if (!response.ok) {
        throw new Error(`Status de réponse: ${response.status}`);
    }


    return response.json();
}

export async function updateListing(id, listingData) {
    const token = localStorage.getItem("token");

    const response = await fetch(
        `http://localhost:3000/api/v1/annonces/${id}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(listingData),
        }
    );

    if (!response.ok) {
        throw new Error(`Erreur modification : ${response.status}`);
    }

    return response.json();
}

export async function deleteListing(id) {
    const token = localStorage.getItem("token");

    const response = await fetch(
        `http://localhost:3000/api/v1/annonces/${id}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        throw new Error(`Erreur suppression : ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export async function uploadListingPhoto(listingId, file) {
    const token = localStorage.getItem("token");

    const formData = new FormData();
    formData.append("uploaded_file", file);
    formData.append("listingId", String(listingId));
    formData.append("order", "1");

    const response = await fetch(
        "http://localhost:3000/api/v1/photos",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        }
    );

    if (!response.ok) {
        throw new Error(`Erreur upload : ${response.status}`);
    }

    return response.json();
}