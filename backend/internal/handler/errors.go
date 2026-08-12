package handler

import (
	"net/http"

	"tiply/backend/internal/user"
)

// writeUserLookupError writes the appropriate error response for a failed
// user.Repository lookup (404 for "not found", 500 otherwise) and reports
// whether it wrote anything, so callers can do:
//
//	u, err := h.users.FindByUsername(r.Context(), username)
//	if writeUserLookupError(w, err, "Creator tidak ditemukan.", "Gagal mengambil data creator.") {
//		return
//	}
func writeUserLookupError(w http.ResponseWriter, err error, notFoundMsg, genericMsg string) bool {
	if err == nil {
		return false
	}
	if err == user.ErrNotFound {
		writeError(w, http.StatusNotFound, notFoundMsg)
	} else {
		writeError(w, http.StatusInternalServerError, genericMsg)
	}
	return true
}
