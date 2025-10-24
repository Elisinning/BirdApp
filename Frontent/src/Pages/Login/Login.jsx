import React, { useState } from "react";
import { Container, Form, Button, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Login.css";

export function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loginData = { "user":username, "pass":password };
    try {
      const response = await fetch("http://localhost:8080/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });
      
      if (!response.ok) {
        throw new Error("Credenciales incorrectas");
      }
      
      const data = await response.json();
      if (!data.token) {
        throw new Error("Token no recibido del servidor");
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("userName", username);
      localStorage.setItem("userRole", data.role);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100 login-container">
      <Form className="login-form p-4 rounded" onSubmit={handleSubmit}>
        <h2 className="text-center mb-4">Iniciar Sesión</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form.Group controlId="formBasicUsername">
          <Form.Label>Usuario</Form.Label>
          <Form.Control type="text" placeholder="Ingresa tu usuario" value={username} onChange={(e) => setUsername(e.target.value)} />
        </Form.Group>

        <Form.Group controlId="formBasicPassword" className="mt-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control type="password" placeholder="Ingresa tu contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100 mt-4">
          Iniciar Sesión
        </Button>

        <Link to="/register" className="btn btn-secondary w-100 mt-2">
          Registrarse
        </Link>
      </Form>
    </Container>
  );
}
