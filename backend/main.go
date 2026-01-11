package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"

	"github.com/gorilla/websocket" 
)

var cards []Battlecard // This now uses the definition from matcher.go

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

func main() {
	loadCards()
	http.HandleFunc("/ws", handleConnections)

	fmt.Println("✅ Loaded", len(cards), "battlecards")
	fmt.Println("🚀 Server started on :8080")
	http.ListenAndServe(":8080", nil)
}

func loadCards() {
    // The "../" is the key—it looks one folder up for the "data" folder
    content, err := os.ReadFile("../data/battlecards.json") 
    if err != nil {
        fmt.Printf("❌ File Error: %v\n", err)
        return
    }
    
    err = json.Unmarshal(content, &cards)
    if err != nil {
        fmt.Printf("❌ JSON Error: %v\n", err)
        return
    }
}

func handleConnections(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	for {
		_, msg, err := conn.ReadMessage()
		if err != nil {
			break
		}
		
		// Use our logic from matcher.go!
		match := FindMatch(string(msg), cards)
		if match != nil {
			conn.WriteJSON(match)
		}
	}
}