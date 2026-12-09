variable "region" {
  type    = string
  default = "ap-south-1" # Mumbai, a common choice for Bangladesh
}

variable "instance_type" {
  type    = string
  default = "t3.small"
}

variable "ssh_cidr" {
  description = "Your office/home IP in CIDR form, e.g. 203.0.113.10/32"
  type        = string
}
