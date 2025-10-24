import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Table, Badge } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import TemperaturaHumedad from '../../components/TemperaturaHumedad';
import axios from 'axios';

export function Welcome() {
  const [userName, setUserName] = useState('Usuario');
  const [userRole, setUserRole] = useState('');
  const [lastUsers, setLastUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Obtener el nombre del usuario del localStorage
    const storedName = localStorage.getItem('userName');
    const storedRole = localStorage.getItem('userRole');
    
    if (storedName) {
      setUserName(storedName);
    }
    if (storedRole) {
      setUserRole(storedRole);
    }
    
    // Si es admin, cargar últimos usuarios
    if (storedRole === 'ADMIN') {
      loadLastUsers();
    }
  }, []);

  const loadLastUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/admin/users/last', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setLastUsers(response.data);
    } catch (error) {
      console.error('Error al cargar últimos usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    return role === 'ADMIN' ? 'danger' : 'primary';
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col xs={12} className="mb-4">
          <Card className="text-center shadow">
            <Card.Body>
              <h1 className="display-4 mb-4">¡Bienvenido, {userName}!</h1>
              <p className="lead">
                Gracias por iniciar sesión en BirdApp. Estamos aquí para ayudarte a gestionar tu inventario de manera eficiente.
              </p>
              <Badge bg={getRoleBadge(userRole)} className="mb-3">
                {userRole || 'USER'}
              </Badge>
              <hr className="my-4" />
              <p>
                ¿Qué te gustaría hacer hoy?
              </p>
            </Card.Body>
          </Card>
        </Col>
        
        {userRole === 'ADMIN' && (
          <Col xs={12} className="mb-4">
            <Card className="shadow">
              <Card.Body>
                <h2 className="h4 mb-4">Últimos 5 Usuarios Registrados</h2>
                {loading ? (
                  <p>Cargando usuarios...</p>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Rol</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lastUsers.map((user) => (
                        <tr key={user.id}>
                          <td>{user.username}</td>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>
                            <Badge bg={getRoleBadge(user.role)}>
                              {user.role}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        )}
        
        <Col xs={12}>
          <Card className="shadow">
            <Card.Body>
              <h2 className="h4 mb-4">Condiciones Ambientales</h2>
              <TemperaturaHumedad />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
} 