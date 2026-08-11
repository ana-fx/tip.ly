package midtrans

import (
	"bytes"
	"context"
	"crypto/sha512"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
)

const (
	sandboxSnapURL    = "https://app.sandbox.midtrans.com/snap/v1/transactions"
	productionSnapURL = "https://app.midtrans.com/snap/v1/transactions"
)

type Client struct {
	serverKey  string
	snapURL    string
	httpClient *http.Client
}

func NewClient(serverKey string, isProduction bool) *Client {
	snapURL := sandboxSnapURL
	if isProduction {
		snapURL = productionSnapURL
	}
	return &Client{serverKey: serverKey, snapURL: snapURL, httpClient: &http.Client{}}
}

type customerDetails struct {
	FirstName string `json:"first_name"`
}

type transactionDetails struct {
	OrderID     string `json:"order_id"`
	GrossAmount int64  `json:"gross_amount"`
}

type createSnapRequest struct {
	TransactionDetails transactionDetails `json:"transaction_details"`
	CustomerDetails    customerDetails    `json:"customer_details"`
}

type createSnapResponse struct {
	Token       string `json:"token"`
	RedirectURL string `json:"redirect_url"`
}

// CreateTransaction membuat transaksi Snap di Midtrans dan mengembalikan
// token yang dipakai frontend untuk membuka popup pembayaran (snap.pay).
func (c *Client) CreateTransaction(ctx context.Context, orderID string, amount int64, donorName string) (*createSnapResponse, error) {
	if donorName == "" {
		donorName = "Anonim"
	}

	body := createSnapRequest{
		TransactionDetails: transactionDetails{OrderID: orderID, GrossAmount: amount},
		CustomerDetails:    customerDetails{FirstName: donorName},
	}

	payload, err := json.Marshal(body)
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.snapURL, bytes.NewReader(payload))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Authorization", "Basic "+basicAuth(c.serverKey))

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		return nil, fmt.Errorf("midtrans: unexpected status %d", resp.StatusCode)
	}

	var res createSnapResponse
	if err := json.NewDecoder(resp.Body).Decode(&res); err != nil {
		return nil, err
	}
	return &res, nil
}

func basicAuth(serverKey string) string {
	return base64.StdEncoding.EncodeToString([]byte(serverKey + ":"))
}

// VerifySignature mengecek signature_key pada notifikasi webhook Midtrans
// sesuai dokumentasi mereka: SHA512(order_id+status_code+gross_amount+ServerKey).
func VerifySignature(serverKey, orderID, statusCode, grossAmount, signatureKey string) bool {
	sum := sha512.Sum512([]byte(orderID + statusCode + grossAmount + serverKey))
	expected := fmt.Sprintf("%x", sum)
	return expected == signatureKey
}
