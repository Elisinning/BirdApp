import React, { useState } from 'react';
import { Container, Row, Col, Nav, Card, Button, Form, Navbar, Badge } from 'react-bootstrap';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BsHouseDoor, BsGear, BsBoxArrowRight, BsPlusCircle, BsList, BsClipboardData, BsShield } from 'react-icons/bs';
import RegistroAve from '../../components/RegistroAve';
import ListadoAves from '../../components/ListadoAves';
import Inventario from '../../components/Inventario';

// Componente principal del Dashboard
export function Dashboard() {
  const [activeKey, setActiveKey] = useState('home');
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    navigate('/');
  };

  return (
    <Container fluid className="dashboard-container p-0">
      {/* Navbar superior */}
      <Navbar bg="primary" variant="dark" expand="lg" className="px-3">
        <Navbar.Brand as={Link} to="/dashboard">BirdApp</Navbar.Brand>
        <Navbar.Toggle aria-controls="top-navbar" />
        <Navbar.Collapse id="top-navbar">
          <Nav className="me-auto">
            <Nav.Link 
              as={Link} 
              to="/dashboard" 
              className={activeKey === 'home' ? 'active' : ''}
              onClick={() => setActiveKey('home')}
            >
              <BsHouseDoor className="me-1" /> Inicio
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/dashboard/listado-aves"
              className={activeKey === 'listado-aves' ? 'active' : ''}
              onClick={() => setActiveKey('listado-aves')}
            >
              <BsList className="me-1" /> Listado de Aves
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/dashboard/inventario"
              className={activeKey === 'inventario' ? 'active' : ''}
              onClick={() => setActiveKey('inventario')}
            >
              <BsClipboardData className="me-1" /> Inventario
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/dashboard/registro-ave"
              className={activeKey === 'registro-ave' ? 'active' : ''}
              onClick={() => setActiveKey('registro-ave')}
            >
              <BsPlusCircle className="me-1" /> Registrar Ave
            </Nav.Link>
            {userRole === 'ADMIN' && (
              <Nav.Link 
                as={Link} 
                to="/dashboard/admin"
                className={activeKey === 'admin' ? 'active' : ''}
                onClick={() => setActiveKey('admin')}
              >
                <BsShield className="me-1" /> Administración
              </Nav.Link>
            )}
          </Nav>
          <Nav>
            <Nav.Link disabled className="text-light">
              <Badge bg={userRole === 'ADMIN' ? 'danger' : 'primary'}>
                {userRole || 'USER'}
              </Badge>
              <span className="ms-2">{userName}</span>
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/dashboard/settings"
              className={activeKey === 'settings' ? 'active' : ''}
              onClick={() => setActiveKey('settings')}
            >
              <BsGear className="me-1" /> Configuración
            </Nav.Link>
            <Nav.Link onClick={handleLogout}>
              <BsBoxArrowRight className="me-1" /> Cerrar Sesión
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Navbar>
        
        {/* Contenido principal */}
      <div className="p-4">
          <Outlet />
      </div>
    </Container>
  );
}

// Componente de Resumen
export function DashboardSummary() {
  return (
    <div>
      <h2>Resumen</h2>
      <p className="text-muted">Vista general de datos importantes</p>
      
      <Row className="mt-4">
        <Col md={3}>
          <Card className="text-center mb-4">
            <Card.Body>
              <h3>125</h3>
              <Card.Text>Usuarios Activos</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center mb-4">
            <Card.Body>
              <h3>$12,456</h3>
              <Card.Text>Ingresos Totales</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center mb-4">
            <Card.Body>
              <h3>48</h3>
              <Card.Text>Nuevos Registros</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center mb-4">
            <Card.Body>
              <h3>86%</h3>
              <Card.Text>Tasa de Retención</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row>
        <Col md={8}>
          <Card className="mb-4">
            <Card.Header>Actividad Reciente</Card.Header>
            <Card.Body>
              <p>Aquí irá un gráfico o tabla de actividad reciente</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="mb-4">
            <Card.Header>Tareas Pendientes</Card.Header>
            <Card.Body>
              <ul className="list-unstyled">
                <li className="mb-2">✅ Revisar informes mensuales</li>
                <li className="mb-2">⏳ Actualizar datos de usuario</li>
                <li className="mb-2">⏳ Verificar seguridad</li>
                <li className="mb-2">❌ Completar reporte trimestral</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// Componente de Análisis
export function DashboardAnalytics() {
  return (
    <div>
      <h2>Análisis</h2>
      <p className="text-muted">Análisis detallado de datos y tendencias</p>
      
      <Row className="mt-4">
        <Col md={6}>
          <Card className="mb-4">
            <Card.Header>Tendencias de Ventas</Card.Header>
            <Card.Body>
              <div className="chart-placeholder" style={{ height: '300px', background: '#f8f9fa', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <p className="text-muted">Gráfico de tendencias de ventas</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="mb-4">
            <Card.Header>Distribución de Usuarios</Card.Header>
            <Card.Body>
              <div className="chart-placeholder" style={{ height: '300px', background: '#f8f9fa', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <p className="text-muted">Gráfico de distribución de usuarios</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row>
        <Col md={12}>
          <Card className="mb-4">
            <Card.Header>Análisis de Comportamiento</Card.Header>
            <Card.Body>
              <div className="chart-placeholder" style={{ height: '400px', background: '#f8f9fa', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <p className="text-muted">Gráfico de análisis de comportamiento</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// Componente de Reportes
export function DashboardReports() {
  return (
    <div>
      <h2>Reportes</h2>
      <p className="text-muted">Informes y reportes generados</p>
      
      <Card className="mb-4 mt-4">
        <Card.Header>Reportes Disponibles</Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Body>
                  <h5>Reporte de Ventas</h5>
                  <p className="text-muted">Última actualización: 15/03/2025</p>
                  <Button variant="primary" size="sm">Descargar</Button>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Body>
                  <h5>Reporte de Usuarios</h5>
                  <p className="text-muted">Última actualización: 10/03/2025</p>
                  <Button variant="primary" size="sm">Descargar</Button>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Body>
                  <h5>Reporte Financiero</h5>
                  <p className="text-muted">Última actualización: 01/03/2025</p>
                  <Button variant="primary" size="sm">Descargar</Button>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="mb-3">
                <Card.Body>
                  <h5>Reporte de Inventario</h5>
                  <p className="text-muted">Última actualización: 05/03/2025</p>
                  <Button variant="primary" size="sm">Descargar</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      <Card className="mb-4">
        <Card.Header>Generar Nuevo Reporte</Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Reporte</Form.Label>
                  <Form.Select>
                    <option>Ventas</option>
                    <option>Usuarios</option>
                    <option>Financiero</option>
                    <option>Inventario</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Período</Form.Label>
                  <Form.Select>
                    <option>Último mes</option>
                    <option>Último trimestre</option>
                    <option>Último año</option>
                    <option>Personalizado</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Button variant="success">Generar Reporte</Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

// Componente de Configuración
export function DashboardSettings() {
  return (
    <div>
      <h2>Configuración</h2>
      <p className="text-muted">Configuración de la cuenta y preferencias</p>
      
      <Row className="mt-4">
        <Col md={6}>
          <Card className="mb-4">
            <Card.Header>Datos de Perfil</Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre</Form.Label>
                  <Form.Control type="text" placeholder="Tu nombre" defaultValue="Juan Pérez" />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control type="email" placeholder="Tu correo" defaultValue="juan@ejemplo.com" />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control type="password" placeholder="********" />
                </Form.Group>
                <Button variant="primary">Guardar Cambios</Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="mb-4">
            <Card.Header>Preferencias</Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Check 
                    type="switch"
                    id="notificaciones-email"
                    label="Recibir notificaciones por correo"
                    defaultChecked
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Check 
                    type="switch"
                    id="tema-oscuro"
                    label="Activar tema oscuro"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Check 
                    type="switch"
                    id="login-automatico"
                    label="Iniciar sesión automáticamente"
                    defaultChecked
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Idioma</Form.Label>
                  <Form.Select defaultValue="es">
                    <option value="es">Español</option>
                    <option value="en">Inglés</option>
                    <option value="fr">Francés</option>
                  </Form.Select>
                </Form.Group>
                <Button variant="primary">Guardar Preferencias</Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// Componente de Registro de Aves
export function DashboardRegistroAve() {
  return (
    <div>
      <h2>Registro de Aves</h2>
      <p className="text-muted">Registra nuevas aves en el sistema</p>
      <RegistroAve />
    </div>
  );
}

// Componente de Listado de Aves
export function DashboardListadoAves() {
  return <ListadoAves />;
}

// Componente de Inventario
export function DashboardInventario() {
  return <Inventario />;
}