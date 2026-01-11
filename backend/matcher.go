package main

import (
	"strings"
)

type Battlecard struct {
	Trigger  string `json:"trigger"`  // Changed from Keyword
	Guidance string `json:"guidance"` // Changed from Title/Content
	Category string `json:"category"`
}

func FindMatch(transcript string, cards []Battlecard) *Battlecard {
    // lowercase everything to make it case-insensitive
    cleanTranscript := strings.ToLower(transcript)

    for _, card := range cards {
        if strings.Contains(cleanTranscript, strings.ToLower(card.Trigger)) {
            return &card
        }
    }
    return nil
}