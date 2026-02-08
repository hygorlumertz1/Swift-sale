import React, { useState, useMemo, useEffect } from 'react';
import { Container, Row, Col, Button, Table, InputGroup, FormControl, Form, Badge, Modal } from 'react-bootstrap';
import { FaSearch, FaEye, FaArrowLeft, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './Ticket.css';
import { TicketsService } from '../../services/faturamento/ticket-service.tsx';
import { Tickets } from '../../models/ticket.ts';
import { MoneyUtils } from "../../utils/money-utils.ts";

const _ticketService = new TicketsService();

type SortField = 'id' | 'total' | 'created_at' | 'cliente';
type SortOrder = 'asc' | 'desc';

const Ticket = () => {
  const [tickets, setTickets] = useState<Tickets[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [ticketAtual, setTicketAtual] = useState<Tickets | null>(null);
  const [termoBusca, setTermoBusca] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const ticketsDoServidor = await _ticketService.getAllTickets();
        setTickets(ticketsDoServidor);
      } catch (error) {
        console.error("Erro ao buscar tickets:", error);
      }
    };

    fetchTickets();
  }, []);

  const handleShowModal = (ticket: Tickets) => {
    setTicketAtual(ticket);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setTicketAtual(null);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <FaSort className="ms-1" />;
    return sortOrder === 'asc' ? <FaSortUp className="ms-1" /> : <FaSortDown className="ms-1" />;
  };

  const limparFiltros = () => {
    setTermoBusca('');
    setDataInicio('');
    setDataFim('');
  };

  // Função para formatar nome completo
  const getNomeCompleto = (pessoa: any) => {
    if (!pessoa?.nome) return null;
    const nome = pessoa.nome;
    const sobrenome = pessoa.sobrenome || '';
    return sobrenome ? `${nome} ${sobrenome}` : nome;
  };

  const ticketsFiltradosEOrdenados = useMemo(() => {
    let resultado = [...tickets];

    if (termoBusca) {
      resultado = resultado.filter(t => {
        const nomeCompleto = getNomeCompleto(t.cliente)?.toLowerCase() || '';
        const cpf = t.cliente?.cpf?.toLowerCase() || '';
        return nomeCompleto.includes(termoBusca.toLowerCase()) || cpf.includes(termoBusca.toLowerCase());
      });
    }

    if (dataInicio) {
      const inicio = new Date(dataInicio);
      inicio.setHours(0, 0, 0, 0);
      resultado = resultado.filter(t => new Date(t.created_at) >= inicio);
    }

    if (dataFim) {
      const fim = new Date(dataFim);
      fim.setHours(23, 59, 59, 999);
      resultado = resultado.filter(t => new Date(t.created_at) <= fim);
    }

    resultado.sort((a, b) => {
      let valorA: any;
      let valorB: any;

      switch (sortField) {
        case 'id':
          valorA = a.id;
          valorB = b.id;
          break;
        case 'total':
          valorA = parseFloat(a.total);
          valorB = parseFloat(b.total);
          break;
        case 'created_at':
          valorA = new Date(a.created_at).getTime();
          valorB = new Date(b.created_at).getTime();
          break;
        case 'cliente':
          valorA = getNomeCompleto(a.cliente)?.toLowerCase() || '';
          valorB = getNomeCompleto(b.cliente)?.toLowerCase() || '';
          break;
        default:
          return 0;
      }

      if (valorA < valorB) return sortOrder === 'asc' ? -1 : 1;
      if (valorA > valorB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return resultado;
  }, [tickets, termoBusca, dataInicio, dataFim, sortField, sortOrder]);

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatarCPF = (cpf: string) => {
    if (!cpf) return '-';
    const numeros = cpf.replace(/\D/g, '');
    return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const calcularTotalGeral = () => {
    return ticketsFiltradosEOrdenados.reduce((acc, ticket) => acc + parseFloat(ticket.total), 0);
  };

  return (
    <Container fluid className="mt-4">
      <Row className="align-items-center mb-4">
        <Col>
          <h1 className="h3">Relatório de Tickets</h1>
        </Col>
        <Col className="text-end">
          <Button variant="secondary" className="me-2" onClick={() => navigate('/faturamento')}>
            <FaArrowLeft className="me-1" /> Voltar
          </Button>
        </Col>
      </Row>

      {/* Filtros */}
      <Row className="mb-3 align-items-end">
        <Col md={4}>
          <Form.Label className="small mb-1">Buscar</Form.Label>
          <InputGroup>
            <InputGroup.Text><FaSearch /></InputGroup.Text>
            <FormControl
              placeholder="Cliente ou CPF..."
              value={termoBusca}
              onChange={(e) => setTermoBusca(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label className="small mb-1">Data Início</Form.Label>
            <Form.Control
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Group>
            <Form.Label className="small mb-1">Data Fim</Form.Label>
            <Form.Control
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={2}>
          <Button variant="outline-secondary" onClick={limparFiltros} className="w-100">
            Limpar Filtros
          </Button>
        </Col>
      </Row>

      {/* Resumo */}
      <Row className="mb-3">
        <Col>
          <div className="d-flex gap-3">
            <Badge bg="primary" className="p-2">
              Total de Tickets: {ticketsFiltradosEOrdenados.length}
            </Badge>
            <Badge bg="success" className="p-2">
              Valor Total: {MoneyUtils.formatarMoeda(calcularTotalGeral())}
            </Badge>
          </div>
        </Col>
      </Row>

      {/* Tabela */}
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th 
              onClick={() => handleSort('id')} 
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              # {getSortIcon('id')}
            </th>
            <th 
              onClick={() => handleSort('cliente')} 
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              Cliente {getSortIcon('cliente')}
            </th>
            <th>CPF</th>
            <th 
              onClick={() => handleSort('total')} 
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              Total {getSortIcon('total')}
            </th>
            <th 
              onClick={() => handleSort('created_at')} 
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              Data/Hora {getSortIcon('created_at')}
            </th>
            <th className="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          {ticketsFiltradosEOrdenados.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-4">
                Nenhum ticket encontrado
              </td>
            </tr>
          ) : (
            ticketsFiltradosEOrdenados.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.id}</td>
                <td>
                  {getNomeCompleto(ticket.cliente) || <em className="text-muted">Sem cliente</em>}
                </td>
                <td>
                  {ticket.cliente?.cpf ? formatarCPF(ticket.cliente.cpf) : '-'}
                </td>
                <td className="fw-bold">{MoneyUtils.formatarMoeda(ticket.total)}</td>
                <td>{formatarData(ticket.created_at)}</td>
                <td className="text-center">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    onClick={() => handleShowModal(ticket)}
                  >
                    <FaEye className="me-1" /> Mais Detalhes
                  </Button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      {/* Modal de Detalhes */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalhes do Ticket #{ticketAtual?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {ticketAtual && (
            <>
              <Row className="mb-3">
                <Col md={6}>
                  <h6 className="text-muted">Informações do Cliente</h6>
                  <p className="mb-1">
                    <strong>Nome:</strong>{' '}
                    {getNomeCompleto(ticketAtual.cliente) || 'Sem cliente'}
                  </p>
                  <p className="mb-1">
                    <strong>CPF:</strong>{' '}
                    {ticketAtual.cliente?.cpf ? formatarCPF(ticketAtual.cliente.cpf) : '-'}
                  </p>
                </Col>
                <Col md={6}>
                  <h6 className="text-muted">Informações do Ticket</h6>
                  <p className="mb-1">
                    <strong>Data/Hora:</strong> {formatarData(ticketAtual.created_at)}
                  </p>
                  <p className="mb-1">
                    <strong>Usuário:</strong>{' '}
                    {getNomeCompleto(ticketAtual.usuario) || '-'}
                  </p>
                </Col>
              </Row>

              <hr />

              <h6 className="text-muted mb-3">Itens do Pedido</h6>
              <Table bordered size="sm">
                <thead className="table-light">
                  <tr>
                    <th>Produto</th>
                    <th className="text-center" style={{ width: '120px' }}>Quantidade</th>
                    <th className="text-end" style={{ width: '150px' }}>Valor Unit.</th>
                    <th className="text-end" style={{ width: '150px' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {ticketAtual.itens?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.produto?.nome || '-'}</td>
                      <td className="text-center">{item.quantidade}</td>
                      <td className="text-end">
                        {MoneyUtils.formatarMoeda(item.valorUnitario || 0)}
                      </td>
                      <td className="text-end">
                        {MoneyUtils.formatarMoeda(
                          item.valorTotal || (item.quantidade * (item.valorUnitario || 0))
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="table-light">
                  <tr>
                    <td colSpan={3} className="text-end fw-bold">TOTAL:</td>
                    <td className="text-end fw-bold">
                      {MoneyUtils.formatarMoeda(ticketAtual.total)}
                    </td>
                  </tr>
                </tfoot>
              </Table>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Fechar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Ticket;