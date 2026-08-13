package handler

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"
)

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

// decodeJSON decodes the request body into T, writing a standard 400
// response and returning ok=false on failure so callers can just do:
//
//	req, ok := decodeJSON[myRequest](w, r)
//	if !ok { return }
func decodeJSON[T any](w http.ResponseWriter, r *http.Request) (T, bool) {
	var v T
	if err := json.NewDecoder(r.Body).Decode(&v); err != nil {
		writeError(w, http.StatusBadRequest, "Request tidak valid.")
		var zero T
		return zero, false
	}
	return v, true
}

// normalize trims whitespace and lowercases a user-supplied field (email,
// username) so lookups and comparisons are consistent regardless of casing.
func normalize(s string) string {
	return strings.TrimSpace(strings.ToLower(s))
}

// formatTimestamp is the one place every handler formats a time.Time for a
// JSON response. Always use RFC3339Nano (not RFC3339): anything that later
// round-trips this value back as a "since" cursor (e.g. the overlay poller)
// needs full precision, or it can re-match the same row on the next poll —
// RFC3339's second-only precision caused exactly that bug once already.
func formatTimestamp(t time.Time) string {
	return t.Format(time.RFC3339Nano)
}
