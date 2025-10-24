import React, { useState } from "react";
import { Container, Form, Button, Alert, Row, Col } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Register.css";
import { Link, useNavigate } from "react-router-dom";

export function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    cedula: "",
    telefono: "",
    direccion: {
      carrera: "",
      calle: "",
      numero: "",
      ciudad: ""
    }
  });
  
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Función para actualizar el estado de los campos simples
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Función para actualizar los campos de dirección (objetos anidados)
  const handleDireccionChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      direccion: {
        ...formData.direccion,
        [name]: value
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Crear objeto de datos según el formato JSON requerido
    const userData = {
      user: formData.username,
      pass: formData.password,
      name: formData.name,
      email: formData.email,
      cedula: formData.cedula,
      telefono: formData.telefono,
      direccion: formData.direccion
    };
    
    try {
      const response = await fetch("http://localhost:8080/login/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
     
      if (!response.ok) {
        throw new Error("Error en el registro");
      }
     
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100 register-container">
      <Form className="register-form p-4 rounded" onSubmit={handleSubmit}>
        <h2 className="text-center mb-4">Registrarse</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form.Group controlId="formBasicName">
          <Form.Label>Nombre</Form.Label>
          <Form.Control 
            type="text" 
            name="name"
            placeholder="Ingresa tu nombre completo" 
            value={formData.name} 
            onChange={handleChange} 
            required 
          />
        </Form.Group>
        
        <Form.Group controlId="formBasicEmail" className="mt-3">
          <Form.Label>Correo Electrónico</Form.Label>
          <Form.Control 
            type="email"
            name="email" 
            placeholder="Ingresa tu correo" 
            value={formData.email} 
            onChange={handleChange} 
            required 
          />
        </Form.Group>
        
        <Form.Group controlId="formBasicUsername" className="mt-3">
          <Form.Label>Usuario</Form.Label>
          <Form.Control 
            type="text"
            name="username" 
            placeholder="Ingresa tu usuario" 
            value={formData.username} 
            onChange={handleChange} 
            required 
          />
        </Form.Group>
        
        <Form.Group controlId="formBasicPassword" className="mt-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control 
            type="password"
            name="password" 
            placeholder="Ingresa tu contraseña" 
            value={formData.password} 
            onChange={handleChange} 
            required 
          />
        </Form.Group>
        
        <Form.Group controlId="formBasicCedula" className="mt-3">
          <Form.Label>Cédula</Form.Label>
          <Form.Control 
            type="text"
            name="cedula" 
            placeholder="Ingresa tu número de cédula" 
            value={formData.cedula} 
            onChange={handleChange} 
            required 
          />
        </Form.Group>
        
        <Form.Group controlId="formBasicTelefono" className="mt-3">
          <Form.Label>Teléfono</Form.Label>
          <Form.Control 
            type="tel"
            name="telefono" 
            placeholder="Ingresa tu número de teléfono" 
            value={formData.telefono} 
            onChange={handleChange} 
            required 
          />
        </Form.Group>
        
        <h4 className="mt-4">Dirección</h4>
        
        <Row>
          <Col md={6}>
            <Form.Group controlId="formBasicCarrera" className="mt-2">
              <Form.Label>Carrera</Form.Label>
              <Form.Control 
                type="text"
                name="carrera" 
                placeholder="Carrera" 
                value={formData.direccion.carrera} 
                onChange={handleDireccionChange} 
                required 
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="formBasicCalle" className="mt-2">
              <Form.Label>Calle</Form.Label>
              <Form.Control 
                type="text"
                name="calle" 
                placeholder="Calle" 
                value={formData.direccion.calle} 
                onChange={handleDireccionChange} 
                required 
              />
            </Form.Group>
          </Col>
        </Row>
        
        <Row>
          <Col md={6}>
            <Form.Group controlId="formBasicNumero" className="mt-2">
              <Form.Label>Número</Form.Label>
              <Form.Control 
                type="text"
                name="numero" 
                placeholder="Número" 
                value={formData.direccion.numero} 
                onChange={handleDireccionChange} 
                required 
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="formBasicCiudad" className="mt-2">
              <Form.Label>Ciudad</Form.Label>
              <Form.Control 
                type="text"
                name="ciudad" 
                placeholder="Ciudad" 
                value={formData.direccion.ciudad} 
                onChange={handleDireccionChange} 
                required 
              />
            </Form.Group>
          </Col>
        </Row>
        
        <Button variant="primary" type="submit" className="w-100 mt-4">
          Registrarse
        </Button>
        
        <Link to="/" className="btn btn-secondary w-100 mt-2">
          Volver al Login
        </Link>
      </Form>
    </Container>
  );
}