package main

import "testing"

func TestFindMatch(t *testing.T) {
	cards := []Battlecard{
		{Keyword: "pricing", Title: "Price Card", Content: "Show discount"},
	}

	result := FindMatch("What is your pricing?", cards)
	if result == nil || result.Content != "Show discount" {
		t.Errorf("Expected guidance, got %v", result)
	}
}