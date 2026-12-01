package main

import (
	"log"
	"os"

	"github.com/edunexus/edunexus/internal/platform/bootstrap"
)

func main() {
	// `go run .` starts in backend/. Keep the root .env and upload paths
	// identical to the existing apps/api entry point and deployed API.
	if workspace, err := os.Stat("../go.work"); err == nil && !workspace.IsDir() {
		if err := os.Chdir(".."); err != nil {
			log.Fatal("Cannot use project working directory: ", err)
		}
	}
	bootstrap.Run()
}
