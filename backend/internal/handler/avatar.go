package handler

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"tiply/backend/internal/user"
)

const maxAvatarSize = 2 << 20 // 2MB

var allowedAvatarTypes = map[string]string{
	"image/png":  ".png",
	"image/jpeg": ".jpg",
	"image/webp": ".webp",
}

type AvatarHandler struct {
	users      *user.Repository
	uploadsDir string
}

func NewAvatarHandler(users *user.Repository, uploadsDir string) *AvatarHandler {
	return &AvatarHandler{users: users, uploadsDir: uploadsDir}
}

// UploadAvatar terima file foto profil opsional saat lengkapi akun (atau
// nanti dari halaman pengaturan). Ukuran dan tipe file dibatasi supaya tidak
// disalahgunakan untuk upload sembarang file.
func (h *AvatarHandler) UploadAvatar(w http.ResponseWriter, r *http.Request, userID string) {
	r.Body = http.MaxBytesReader(w, r.Body, maxAvatarSize)
	if err := r.ParseMultipartForm(maxAvatarSize); err != nil {
		writeError(w, http.StatusBadRequest, "File terlalu besar atau tidak valid.")
		return
	}

	file, header, err := r.FormFile("avatar")
	if err != nil {
		writeError(w, http.StatusBadRequest, "File avatar wajib disertakan.")
		return
	}
	defer file.Close()

	contentType := header.Header.Get("Content-Type")
	ext, ok := allowedAvatarTypes[contentType]
	if !ok {
		writeError(w, http.StatusBadRequest, "Format file harus PNG, JPEG, atau WebP.")
		return
	}

	if err := os.MkdirAll(h.uploadsDir, 0o755); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyiapkan penyimpanan file.")
		return
	}

	filename := userID + ext
	dest, err := os.Create(filepath.Join(h.uploadsDir, filename))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyimpan file.")
		return
	}
	defer dest.Close()

	if _, err := io.Copy(dest, file); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyimpan file.")
		return
	}

	// Nama file avatar tetap sama antar-upload (dikunci ke userID), jadi tanpa
	// query param ini browser/React akan mengira URL-nya tidak berubah dan
	// tidak me-refresh gambarnya walau isi filenya sudah beda.
	avatarURL := fmt.Sprintf("/uploads/avatars/%s?v=%d", filename, time.Now().UnixNano())
	if err := h.users.UpdateAvatar(r.Context(), userID, avatarURL); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memperbarui avatar.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"avatarUrl": avatarURL})
}
