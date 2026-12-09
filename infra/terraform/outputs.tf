output "public_ip" {
  value = aws_instance.app.public_ip
}

output "ecr_url" {
  value = aws_ecr_repository.api.repository_url
}
