// @title EduNexus API
// @version 1.0
// @description EduNexus Backend API
// @host localhost:8080
// @BasePath /
//
// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization
// @description Enter: Bearer <your JWT access token>

package main

import "github.com/edunexus/edunexus/internal/platform/bootstrap"

func main() {
	bootstrap.Run()
}
