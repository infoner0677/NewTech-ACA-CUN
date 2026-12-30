const { useState, useEffect } = React;

const API = {
  productos: 'api/productos.php',
  auth: 'api/auth.php',
  ordenes: 'api/ordenes.php',
  soporte: 'api/soporte.php',
  upload: 'api/upload_imagen.php',
  reporteVentas: 'api/reportes_ventas.php',
  reporteSoporte: 'api/reportes_soporte.php'
};

const TITULOS = {
  pcs: ['PC de escritorio', 'Equipos torre y estaciones de trabajo'],
  laptops: ['Laptops', 'Portátiles para estudio, oficina y gaming'],
  soporte: ['Soporte técnico', 'Servicios y agendamiento con asignación automática'],
  perifericos: ['Periféricos', 'Accesorios, audio y control'],
  admin: ['Panel Admin', 'Gestión de inventario y reportes']
};

const formatoCOP = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(Number(valor) || 0);

function App() {
  const [usuario, setUsuario] = useState(null);
  const [seccion, setSeccion] = useState(null);
  const [productos, setProductos] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [carrito, setCarrito] = useState([]);

  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [mostrarAdmin, setMostrarAdmin] = useState(true);
  const [itemAgregado, setItemAgregado] = useState(null);
  const [facturaModal, setFacturaModal] = useState(null);
  const [ticketModal, setTicketModal] = useState(null);

  const [msgLogin, setMsgLogin] = useState({ texto: '', tipo: '' });
  const [msgAdmin, setMsgAdmin] = useState({ texto: '', tipo: '' });
  const [msgCheckout, setMsgCheckout] = useState({ texto: '', tipo: '' });
  const [msgSoporte, setMsgSoporte] = useState({ texto: '', tipo: '' });
  const [vistaAdmin, setVistaAdmin] = useState('crud'); // 'crud' | 'ventas' | 'soportes'
  const [subCrud, setSubCrud] = useState('crear');       // 'crear' | 'actualizar' | 'eliminar'
  const [catCrear, setCatCrear] = useState('pcs');
  const [imagenSubida, setImagenSubida] = useState('');
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  const [catAdmin, setCatAdmin] = useState('pcs');
  const [productosAdmin, setProductosAdmin] = useState([]);
  const [idEditar, setIdEditar] = useState('');
  const [formEditar, setFormEditar] = useState({
    nombre: '',
    categoria: 'pcs',
    precio_compra: '',
    precio_venta: '',
    stock: '',
    sumar_stock: 0,
    imagen_url: '',
    caracteristicas: ''
  });
  const [idEliminar, setIdEliminar] = useState('');

  const [rangoVentas, setRangoVentas] = useState({ desde: '', hasta: '' });
  const [reporteVentas, setReporteVentas] = useState([]);

  const [rangoSoporte, setRangoSoporte] = useState({ desde: '', hasta: '' });
  const [reporteSoporte, setReporteSoporte] = useState({
    items: [],
    total_soportes: 0,
    ganancia_total: 0
  });

  const [modoImagen, setModoImagen] = useState('existente');
  const [imagenesExistentes, setImagenesExistentes] = useState([]);

  useEffect(() => {
    fetch(API.auth, { credentials: 'same-origin' })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (ok && data.ok) setUsuario(data.usuario);
      })
      .catch(() => setUsuario(null));
  }, []);

  const cargarProductos = async (cat = seccion, texto = buscar) => {
    if (!cat) return;
    const params = new URLSearchParams({ categoria: cat });
    if (texto.trim()) params.set('buscar', texto.trim());
    const res = await fetch(`${API.productos}?${params}`);
    const data = await res.json();
    if (res.ok && data.ok) {
      setProductos(data.data);
    } else {
      setProductos([]);
    }
  };

  useEffect(() => {
    if (!seccion) return;
    const t = setTimeout(() => cargarProductos(seccion, buscar), 200);
    return () => clearTimeout(t);
  }, [seccion, buscar]);

  const totalItems = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  const totalMonto = carrito.reduce((acc, i) => acc + i.cantidad * i.precio_venta, 0);

  const comprarProducto = (prod) => {
    setCarrito((prev) => {
      const existe = prev.find((x) => Number(x.id_producto) === Number(prod.id_producto));
      if (existe) {
        if (existe.cantidad >= Number(prod.stock)) return prev;
        return prev.map((x) =>
          Number(x.id_producto) === Number(prod.id_producto)
            ? { ...x, cantidad: x.cantidad + 1 }
            : x
        );
      }
      return [
        ...prev,
        {
          id_producto: Number(prod.id_producto),
          nombre: prod.nombre,
          precio_venta: Number(prod.precio_venta),
          stock: Number(prod.stock),
          cantidad: 1
        }
      ];
    });
    setItemAgregado(prod.nombre);
    setMsgCheckout({ texto: '', tipo: '' });
  };

  const quitarItem = (id) => {
    setCarrito((prev) => prev.filter((i) => i.id_producto !== id));
  };

  const manejarLogin = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await fetch(API.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        accion: 'login',
        correo: fd.get('correo'),
        password: fd.get('password')
      })
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setUsuario(data.usuario);
      setMostrarAdmin(true);
      setMsgLogin({ texto: 'Sesión iniciada.', tipo: 'ok' });
      setTimeout(() => setMostrarLogin(false), 400);
    } else {
      setMsgLogin({ texto: data.error || 'Error al iniciar sesión', tipo: 'err' });
    }
  };

  const cerrarSesion = async () => {
    await fetch(API.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ accion: 'logout' })
    });
    setUsuario(null);
  };

  const crearProducto = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const imagenFinal =
      String(imagenSubida || fd.get('imagen_url') || '').trim() ||
      `assets/img/${catCrear}/default.png`;

    const res = await fetch(API.productos, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        nombre: fd.get('nombre'),
        categoria: fd.get('categoria'),
        caracteristicas: fd.get('caracteristicas'),
        precio_compra: Number(fd.get('precio_compra')),
        precio_venta: Number(fd.get('precio_venta')),
        stock: Number(fd.get('stock')),
        imagen_url: imagenFinal
      })
    });
    const data = await res.json();
    if (res.status === 201 && data.ok) {
      setMsgAdmin({ texto: `Producto creado (#${data.id_producto}).`, tipo: 'ok' });
      e.target.reset();
      setImagenSubida('');
      if (seccion) cargarProductos(seccion, buscar);
      if (vistaAdmin === 'crud') cargarProductosAdmin(catAdmin);
    } else {
      setMsgAdmin({ texto: `${data.error || 'Error'} (HTTP ${res.status})`, tipo: 'err' });
    }
  };

  const confirmarOrden = async (e) => {
    e.preventDefault();
    if (!carrito.length) {
      setMsgCheckout({ texto: 'Carrito vacío.', tipo: 'err' });
      return;
    }
    const fd = new FormData(e.target);
    const res = await fetch(API.ordenes, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        nombre_cliente: fd.get('nombre_cliente'),
        apellido_cliente: fd.get('apellido_cliente'),
        correo_factura: fd.get('correo_factura'),
        telefono_contacto: fd.get('telefono_contacto'),
        direccion_envio: fd.get('direccion_envio'),
        items: carrito.map((i) => ({ id_producto: i.id_producto, cantidad: i.cantidad }))
      })
    });
    const data = await res.json();
    if (res.status === 201 && data.ok) {
      const rawId = data.factura?.id_orden ?? data.id_orden ?? data.id ?? '1';
      const idOrden = String(rawId).replace(/^#/, '');
      const totalPagado = data.factura?.total ?? totalMonto;
      const snapshotFactura = {
        idOrden,
        fecha: new Date().toLocaleString('es-CO'),
        cliente: {
          nombre: fd.get('nombre_cliente') || '',
          apellido: fd.get('apellido_cliente') || '',
          correo: fd.get('correo_factura') || '',
          telefono: fd.get('telefono_contacto') || '',
          direccion: fd.get('direccion_envio') || '',
        },
        items: carrito.map((item) => ({
          nombre: item.nombre,
          cantidad: item.cantidad,
          precio_venta: item.precio_venta,
        })),
        total: totalPagado,
      };

      setMsgCheckout({
        texto: `Orden #${idOrden} confirmada · Total ${formatoCOP(totalPagado)}`,
        tipo: 'ok',
      });
      setCarrito([]);
      e.target.reset();
      if (seccion) cargarProductos(seccion, buscar);
      setMostrarCarrito(false);
      setFacturaModal(snapshotFactura);
    } else {
      setMsgCheckout({ texto: `${data.error || 'Error'} (HTTP ${res.status})`, tipo: 'err' });
    }
  };

  const registrarSoporte = async (e) => {
    e.preventDefault();
    setMsgSoporte({ texto: '', tipo: '' });
    const fd = new FormData(e.target);
    const hoyLocal = new Date();
    const fechaMin = [
      hoyLocal.getFullYear(),
      String(hoyLocal.getMonth() + 1).padStart(2, '0'),
      String(hoyLocal.getDate()).padStart(2, '0'),
    ].join('-');

    const fechaAtencion = String(fd.get('fecha_atencion') || '');
    if (!fechaAtencion || fechaAtencion < fechaMin) {
      setMsgSoporte({
        tipo: 'err',
        texto: 'La fecha de atención no puede ser anterior a hoy.',
      });
      return;
    }

    const franjaNormalizada = String(fd.get('franja_horaria') || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const res = await fetch(API.soporte, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        nombre: fd.get('nombre'),
        correo: fd.get('correo'),
        id_orden: fd.get('id_orden') || null,
        fecha_atencion: fd.get('fecha_atencion'),
        franja_horaria: franjaNormalizada,
        asunto: fd.get('asunto'),
        descripcion: fd.get('descripcion')
      })
    });
    const data = await res.json();
    if (res.status === 201 && data.ok) {
      const ticket = data.ticket || {};
      const t = ticket.tecnico_asignado || {};
      const tecnicoNombre = `${t.nombre ?? ''} ${t.apellido ?? ''}`.trim() || 'No especificado';
      const idOrden = fd.get('id_orden');
      setTicketModal({
        id_ticket: ticket.id_ticket ?? '',
        tecnico: tecnicoNombre,
        nombre: String(fd.get('nombre') || ''),
        correo: String(fd.get('correo') || ''),
        id_orden: idOrden ? String(idOrden) : 'No especificada',
        fecha_atencion: String(fd.get('fecha_atencion') || ''),
        franja_horaria: String(fd.get('franja_horaria') || ''),
        asunto: String(fd.get('asunto') || ''),
        descripcion: String(fd.get('descripcion') || ''),
      });
      setMsgSoporte({ texto: '', tipo: '' });
      e.target.reset();
    } else {
      setMsgSoporte({ texto: `${data.error || 'Error'} (HTTP ${res.status})`, tipo: 'err' });
    }
  };

  const cargarProductosAdmin = async (cat = catAdmin) => {
    const params = new URLSearchParams({ categoria: cat });
    const res = await fetch(`${API.productos}?${params}`, { credentials: 'same-origin' });
    const data = await res.json();
    const lista = res.ok && data.ok && Array.isArray(data.data) ? data.data : [];
    setProductosAdmin(lista);
    if (lista.length > 0) {
      const primero = lista[0];
      setIdEditar(String(primero.id_producto));
      setFormEditar({
        nombre: primero.nombre || '',
        categoria: primero.categoria || cat,
        precio_compra: primero.precio_compra ?? '',
        precio_venta: primero.precio_venta ?? '',
        stock: primero.stock ?? 0,
        sumar_stock: 0,
        imagen_url: primero.imagen_url || '',
        caracteristicas: primero.caracteristicas || ''
      });
      setIdEliminar(String(primero.id_producto));
    } else {
      setIdEditar('');
      setIdEliminar('');
    }
  };

  useEffect(() => {
    if (usuario?.rol === 'admin' && seccion === 'admin' && vistaAdmin === 'crud') {
      cargarProductosAdmin(catAdmin);
    }
  }, [usuario, seccion, vistaAdmin, catAdmin]);

  const cargarImagenesCategoria = async (cat = catCrear) => {
    const params = new URLSearchParams({ categoria: cat, listar_imagenes: '1' });
    const res = await fetch(`${API.upload}?${params}`, { credentials: 'same-origin' });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok && Array.isArray(data.imagenes)) {
      setImagenesExistentes(data.imagenes);
      if (data.imagenes.length > 0 && modoImagen === 'existente') {
        setImagenSubida((prev) => (prev && data.imagenes.includes(prev) ? prev : data.imagenes[0]));
      }
    } else {
      setImagenesExistentes([]);
    }
  };

  useEffect(() => {
    if (usuario?.rol === 'admin' && seccion === 'admin' && vistaAdmin === 'crud' && subCrud === 'crear') {
      cargarImagenesCategoria(catCrear);
    }
  }, [usuario, seccion, vistaAdmin, subCrud, catCrear]);

  const subirImagenCategoria = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setSubiendoImagen(true);
    setMsgAdmin({ texto: '', tipo: '' });
    try {
      const fd = new FormData();
      fd.append('categoria', catCrear);
      fd.append('imagen', archivo);
      const res = await fetch(API.upload, {
        method: 'POST',
        credentials: 'same-origin',
        body: fd
      });
      const data = await res.json();
      if (res.ok && data.ok && data.ruta) {
        setImagenSubida(data.ruta);
        setModoImagen('existente');
        await cargarImagenesCategoria(catCrear);
        setMsgAdmin({ texto: `Imagen guardada en ${data.ruta}`, tipo: 'ok' });
      } else {
        setMsgAdmin({ texto: data.error || 'No se pudo subir la imagen', tipo: 'err' });
      }
    } finally {
      setSubiendoImagen(false);
    }
  };

  const seleccionarProductoEditar = (idStr) => {
    setIdEditar(idStr);
    const prod = productosAdmin.find((p) => String(p.id_producto) === String(idStr));
    if (!prod) return;
    setFormEditar({
      nombre: prod.nombre || '',
      categoria: prod.categoria || catAdmin,
      precio_compra: prod.precio_compra ?? '',
      precio_venta: prod.precio_venta ?? '',
      stock: prod.stock ?? 0,
      sumar_stock: 0,
      imagen_url: prod.imagen_url || '',
      caracteristicas: prod.caracteristicas || ''
    });
  };

  const actualizarProducto = async (e) => {
  e.preventDefault();
  if (!idEditar) return;

  const sumar = Math.max(0, Number(formEditar.sumar_stock || 0));

  const payload = {
    id_producto: Number(idEditar),
    nombre: formEditar.nombre.trim(),
    categoria: catAdmin,
    caracteristicas: formEditar.caracteristicas.trim(),
    precio_compra: Number(formEditar.precio_compra),
    precio_venta: Number(formEditar.precio_venta),
    sumar_stock: sumar,
    imagen_url: formEditar.imagen_url.trim()
  };

  const res = await fetch('api/productos.php', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    setFeedbackAdmin(data.error || `Error al actualizar (HTTP ${res.status})`);
    return;
  }

  const listaActualizada = await cargarProductosAdmin(catAdmin);
  await cargarCatalogo(catAdmin);

  const actualizado = listaActualizada.find((p) => Number(p.id_producto) === Number(idEditar));
  setFormEditar((prev) => ({
    ...prev,
    stock: actualizado ? actualizado.stock : (data.stock_nuevo ?? prev.stock),
    sumar_stock: 0
  }));

  setFeedbackAdmin(data.mensaje || 'Producto actualizado correctamente');
};

  const eliminarProducto = async (e) => {
    e.preventDefault();
    if (!idEliminar) return;
    const res = await fetch(`${API.productos}?id_producto=${encodeURIComponent(idEliminar)}`, {
      method: 'DELETE',
      credentials: 'same-origin'
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setMsgAdmin({ texto: `Producto #${idEliminar} eliminado.`, tipo: 'ok' });
      await cargarProductosAdmin(catAdmin);
      if (seccion && seccion !== 'admin') cargarProductos(seccion, buscar);
    } else {
      setMsgAdmin({ texto: `${data.error || 'No se pudo eliminar'} (HTTP ${res.status})`, tipo: 'err' });
    }
  };

  const aplicarAtajoVentas = (tipo) => {
    const hoy = new Date();
    const fmt = (d) =>
      [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    const hasta = fmt(hoy);
    const desdeDate = new Date(hoy);
    if (tipo === 'semanal') desdeDate.setDate(hoy.getDate() - 6);
    if (tipo === 'mensual') desdeDate.setDate(hoy.getDate() - 29);
    const desde = fmt(desdeDate);
    setRangoVentas({ desde, hasta });
    consultarReporteVentas(desde, hasta);
  };

  const consultarReporteVentas = async (desde = rangoVentas.desde, hasta = rangoVentas.hasta) => {
    if (!desde || !hasta) return;
    const params = new URLSearchParams({ desde, hasta });
    const res = await fetch(`${API.reporteVentas}?${params}`, { credentials: 'same-origin' });
    const data = await res.json();
    if (res.ok && data.ok) {
      setReporteVentas(Array.isArray(data.data) ? data.data : []);
    } else {
      setReporteVentas([]);
    }
  };

  const aplicarAtajoSoporte = (tipo) => {
    const hoy = new Date();
    const fmt = (d) =>
      [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    const hasta = fmt(hoy);
    const desdeDate = new Date(hoy);
    if (tipo === 'semanal') desdeDate.setDate(hoy.getDate() - 6);
    if (tipo === 'mensual') desdeDate.setDate(hoy.getDate() - 29);
    const desde = fmt(desdeDate);
    setRangoSoporte({ desde, hasta });
    consultarReporteSoporte(null, desde, hasta);
  };

  const consultarReporteSoporte = async (e, desdeArg = rangoSoporte.desde, hastaArg = rangoSoporte.hasta) => {
    if (e) e.preventDefault();
    const desde = desdeArg;
    const hasta = hastaArg;
    if (!desde || !hasta) return;
    const params = new URLSearchParams({ desde, hasta });
    const res = await fetch(`${API.reporteSoporte}?${params}`, { credentials: 'same-origin' });
    const data = await res.json();
    if (res.ok && data.ok) {
      const items = Array.isArray(data.items) ? data.items : [];
      items.sort((a, b) => Number(b.cantidad_soportes || 0) - Number(a.cantidad_soportes || 0));
      setReporteSoporte({
        items,
        total_soportes: Number(data.total_soportes ?? items.reduce((s, x) => s + Number(x.cantidad_soportes || 0), 0)),
        ganancia_total: Number(data.ganancia_total ?? items.reduce((s, x) => s + Number(x.ganancia || 0), 0))
      });
    } else {
      setReporteSoporte({ items: [], total_soportes: 0, ganancia_total: 0 });
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <button
            className="brand-btn"
            type="button"
            onClick={() => {
              setSeccion(null);
              setBuscar('');
              setMsgCheckout({ texto: '', tipo: '' });
            }}
          >
            <span className="brand-badge">NT</span>
            <span>
              <strong>NewTech</strong>
              <small>
                {usuario ? `${usuario.nombre} (${usuario.rol})` : 'Virtual Store'}
              </small>
            </span>
          </button>

          <div className="top-actions">
            <button
              className="btn-3d btn-3d-ghost"
              type="button"
              onClick={() => {
                setMsgCheckout({ texto: '', tipo: '' });
                setMostrarCarrito(true);
              }}
            >
              Carrito ({totalItems})
            </button>
            <button
              className="btn-3d btn-3d-accent"
              type="button"
              onClick={() => {
                if (usuario) {
                  cerrarSesion();
                } else {
                  setMsgLogin({ texto: '', tipo: '' });
                  setMostrarLogin(true);
                }
              }}
            >
              {usuario ? 'Cerrar sesión' : 'Iniciar sesión'}
            </button>
          </div>
        </div>
      </header>

      <div className="bg-backdrop" aria-hidden="true">
        <img
          src="assets/img/hero-newtech.png"
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>

      <main className="container">
        <nav className="ribbon-3d" aria-label="Secciones de NewTech">
          {[
            ['pcs', 'PC de escritorio'],
            ['laptops', 'Laptops'],
            ['perifericos', 'Periféricos'],
            ['soporte', 'Soporte'],
            ...(usuario?.rol === 'admin' ? [['admin', 'Admin']] : [])
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`ribbon-tab ${seccion === key ? 'active' : ''}`}
              onClick={() => {
                setSeccion(key);
                setBuscar('');
                if (key === 'admin') setMostrarAdmin(true);
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        {!seccion && (
          <section className="hero-stage">
            <div className="hero-banner">
              <img
                src="assets/img/centrodiv.png"
                alt="Ambiente tecnológico de tienda virtual NewTech"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="hero-overlay">
                <span className="pill">NewTech · Entorno Local (React)</span>
                <h1>Hardware, equipos y soporte sin salir de la página</h1>
                <p>
                  Elige una sección en la cinta 3D superior para explorar el catálogo o agendar
                  asistencia técnica.
                </p>
              </div>
            </div>
          </section>
        )}

        {seccion === 'admin' && usuario?.rol === 'admin' && mostrarAdmin && (
          <section className="panel-box">
            <div className="panel-head">
              <h2>Panel Admin</h2>
              <div className="section-controls">
                <button
                  type="button"
                  className={`btn-3d ${vistaAdmin === 'crud' ? 'btn-3d-accent' : 'btn-3d-ghost'}`}
                  onClick={() => setVistaAdmin('crud')}
                >
                  CRUD Productos
                </button>
                <button
                  type="button"
                  className={`btn-3d ${vistaAdmin === 'ventas' ? 'btn-3d-accent' : 'btn-3d-ghost'}`}
                  onClick={() => setVistaAdmin('ventas')}
                >
                  Reporte Ventas
                </button>
                <button
                  type="button"
                  className={`btn-3d ${vistaAdmin === 'soportes' ? 'btn-3d-accent' : 'btn-3d-ghost'}`}
                  onClick={() => setVistaAdmin('soportes')}
                >
                  Reporte Soportes
                </button>
              </div>
            </div>

            {vistaAdmin === 'crud' && (
              <div>
                <div className="section-controls" style={{ marginBottom: '12px' }}>
                  {['crear', 'actualizar', 'eliminar'].map((modo) => (
                    <button
                      key={modo}
                      type="button"
                      className={`btn-3d ${subCrud === modo ? 'btn-3d-accent' : 'btn-3d-ghost'}`}
                      onClick={() => {
                        setSubCrud(modo);
                        setMsgAdmin({ texto: '', tipo: '' });
                      }}
                    >
                      {modo === 'crear' ? 'Crear' : modo === 'actualizar' ? 'Actualizar' : 'Eliminar'}
                    </button>
                  ))}
                </div>

                {subCrud === 'crear' && (
                  <form className="grid-form" onSubmit={crearProducto}>
                    <select
                      name="categoria"
                      value={catCrear}
                      onChange={(e) => {
                        setCatCrear(e.target.value);
                        setImagenSubida('');
                      }}
                      required
                    >
                      <option value="pcs">pcs</option>
                      <option value="laptops">laptops</option>
                      <option value="perifericos">perifericos</option>
                      <option value="soporte">soporte</option>
                    </select>
                    <input type="text" name="nombre" placeholder="Nombre del producto" required />
                    <input type="number" name="precio_compra" step="0.01" min="0" placeholder="Precio compra" required />
                    <input type="number" name="precio_venta" step="0.01" min="0" placeholder="Precio venta" required />
                    <input type="number" name="stock" min="0" placeholder="Stock inicial" required />

                    <div className="span-2">
                      <label>
                        <small className="muted">Imagen del producto</small>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={subirImagenCategoria}
                          required={!imagenSubida}
                        />
                      </label>

                      {imagenSubida && (
                        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={imagenSubida}
                            alt="Vista previa del producto"
                            style={{
                              width: '90px',
                              height: '90px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              border: '1px solid rgba(255,255,255,0.18)'
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          <small className="muted">Imagen cargada correctamente</small>
                        </div>
                      )}
                    </div>

                    <input
                      type="text"
                      name="caracteristicas"
                      className="span-2"
                      placeholder="Características"
                      required
                    />
                    <button className="btn-3d btn-3d-accent span-2" type="submit" disabled={subiendoImagen}>
                      {subiendoImagen ? 'Subiendo imagen...' : 'Crear producto'}
                    </button>
                  </form>
                )}

                {subCrud === 'actualizar' && (
                  <form className="grid-form" onSubmit={actualizarProducto}>
                    <label>
                      <small className="muted">Categoría</small>
                      <select value={catAdmin} onChange={(e) => setCatAdmin(e.target.value)}>
                        <option value="pcs">pcs</option>
                        <option value="laptops">laptops</option>
                        <option value="perifericos">perifericos</option>
                        <option value="soporte">soporte</option>
                      </select>
                    </label>

                    <label>
                      <small className="muted">Producto a actualizar</small>
                      <select value={idEditar} onChange={(e) => seleccionarProductoEditar(e.target.value)} required>
                        {productosAdmin.map((p) => (
                          <option key={p.id_producto} value={p.id_producto}>
                            #{p.id_producto} · {p.nombre} (Stock: {p.stock})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <small className="muted">Nombre del producto</small>
                      <input
                        type="text"
                        value={formEditar.nombre}
                        disabled={!idEditar}
                        onChange={(e) => setFormEditar({ ...formEditar, nombre: e.target.value })}
                        placeholder="Nombre"
                        required
                      />
                    </label>

                    <label>
                      <small className="muted">Precio de compra (COP)</small>
                      <input
                        type="number"
                        step="0.01"
                        value={formEditar.precio_compra}
                        disabled={!idEditar}
                        onChange={(e) => setFormEditar({ ...formEditar, precio_compra: e.target.value })}
                        placeholder="Precio compra"
                        required
                      />
                    </label>

                    <label>
                      <small className="muted">Precio de venta (COP)</small>
                      <input
                        type="number"
                        step="0.01"
                        value={formEditar.precio_venta}
                        disabled={!idEditar}
                        onChange={(e) => setFormEditar({ ...formEditar, precio_venta: e.target.value })}
                        placeholder="Precio venta"
                        required
                      />
                    </label>

                    <label>
                      <small className="muted">Stock actual (inhabilitado)</small>
                      <input
                        type="number"
                        value={formEditar.stock}
                        disabled
                        readOnly
                        aria-readonly="true"
                      />
                    </label>

                    <label>
                      <small className="muted">Sumar al stock (+)</small>
                      <input
                        type="number"
                        min="0"
                        value={formEditar.sumar_stock}
                        disabled={!idEditar}
                        onChange={(e) => setFormEditar({ ...formEditar, sumar_stock: e.target.value })}
                        placeholder="0"
                      />
                    </label>

                    <label>
                      <small className="muted">Ruta de imagen</small>
                      <input
                        type="text"
                        value={formEditar.imagen_url}
                        disabled={!idEditar}
                        onChange={(e) => setFormEditar({ ...formEditar, imagen_url: e.target.value })}
                        placeholder="assets/img/categoria/imagen.png"
                      />
                    </label>

                    <label className="span-2">
                      <small className="muted">Características</small>
                      <input
                        type="text"
                        value={formEditar.caracteristicas}
                        disabled={!idEditar}
                        onChange={(e) => setFormEditar({ ...formEditar, caracteristicas: e.target.value })}
                        placeholder="Características"
                      />
                    </label>

                    <button className="btn-3d btn-3d-accent span-2" type="submit" disabled={!idEditar}>
                      Guardar cambios
                    </button>
                  </form>
                )}

                {subCrud === 'eliminar' && (
                  <form className="grid-form" onSubmit={eliminarProducto}>
                    <select value={catAdmin} onChange={(e) => setCatAdmin(e.target.value)}>
                      <option value="pcs">pcs</option>
                      <option value="laptops">laptops</option>
                      <option value="perifericos">perifericos</option>
                      <option value="soporte">soporte</option>
                    </select>
                    <select value={idEliminar} onChange={(e) => setIdEliminar(e.target.value)} required>
                      {productosAdmin.map((p) => (
                        <option key={p.id_producto} value={p.id_producto}>
                          #{p.id_producto} · {p.nombre}
                        </option>
                      ))}
                    </select>
                    <button className="btn-3d btn-3d-accent span-2" type="submit" disabled={!idEliminar}>
                      Eliminar producto
                    </button>
                  </form>
                )}

                {msgAdmin.texto && <p className={`feedback ${msgAdmin.tipo}`}>{msgAdmin.texto}</p>}
              </div>
            )}

            {vistaAdmin === 'ventas' && (
              <div>
                <div className="section-controls" style={{ marginBottom: '12px' }}>
                  <button type="button" className="btn-3d btn-3d-ghost" onClick={() => aplicarAtajoVentas('diario')}>Diario</button>
                  <button type="button" className="btn-3d btn-3d-ghost" onClick={() => aplicarAtajoVentas('semanal')}>Semanal</button>
                  <button type="button" className="btn-3d btn-3d-ghost" onClick={() => aplicarAtajoVentas('mensual')}>Mensual</button>
                  <input
                    type="date"
                    value={rangoVentas.desde}
                    onChange={(e) => setRangoVentas({ ...rangoVentas, desde: e.target.value })}
                  />
                  <input
                    type="date"
                    value={rangoVentas.hasta}
                    onChange={(e) => setRangoVentas({ ...rangoVentas, hasta: e.target.value })}
                  />
                  <button type="button" className="btn-3d btn-3d-accent" onClick={() => consultarReporteVentas()}>
                    Generar reporte
                  </button>
                </div>

                {reporteVentas.length > 0 && (
                  <div className="cart-total" style={{ marginBottom: '10px' }}>
                    <span />
                    <strong>
                      Ganancia total:{' '}
                      {formatoCOP(
                        reporteVentas.reduce((acc, row) => {
                          const venta = Number(row.valor_venta || 0);
                          const compra = Number(row.valor_compra || 0);
                          return acc + Number(row.ganancia ?? venta - compra);
                        }, 0)
                      )}
                    </strong>
                  </div>
                )
                }

                <div className="cart-items">
                  {reporteVentas.length === 0 ? (
                    <p className="muted">Selecciona un rango de fechas para ver ventas.</p>
                  ) : (
                    reporteVentas.map((row, idx) => {
                      const venta = Number(row.valor_venta || 0);
                      const compra = Number(row.valor_compra || 0);
                      const ganancia = Number(row.ganancia ?? venta - compra);
                      return (
                        <div className="cart-row" key={idx}>
                          <div>
                            <strong>{row.producto || row.nombre}</strong>
                            <small style={{ display: 'block', color: 'var(--muted)' }}>
                              Cant: {row.cantidad} · Compra: {formatoCOP(compra)} · Venta: {formatoCOP(venta)}
                            </small>
                          </div>
                          <div style={{ textAlign: 'right', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                            <small style={{ display: 'block', color: 'var(--muted)' }}>Ganancia</small>
                            <strong>{formatoCOP(ganancia)}</strong>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {vistaAdmin === 'soportes' && (
              <div>
                <form className="section-controls" style={{ marginBottom: '12px' }} onSubmit={consultarReporteSoporte}>
                  <button type="button" className="btn-3d btn-3d-ghost" onClick={() => aplicarAtajoSoporte('diario')}>Diario</button>
                  <button type="button" className="btn-3d btn-3d-ghost" onClick={() => aplicarAtajoSoporte('semanal')}>Semanal</button>
                  <button type="button" className="btn-3d btn-3d-ghost" onClick={() => aplicarAtajoSoporte('mensual')}>Mensual</button>
                  <input
                    type="date"
                    value={rangoSoporte.desde}
                    onChange={(e) => setRangoSoporte({ ...rangoSoporte, desde: e.target.value })}
                    required
                  />
                  <input
                    type="date"
                    value={rangoSoporte.hasta}
                    onChange={(e) => setRangoSoporte({ ...rangoSoporte, hasta: e.target.value })}
                    required
                  />
                  <button type="submit" className="btn-3d btn-3d-accent">
                    Consultar soportes
                  </button>
                </form>

                <div className="cart-total" style={{ marginBottom: '10px' }}>
                  <span>Total soportes: {reporteSoporte.total_soportes}</span>
                  <strong>Ganancia total: {formatoCOP(reporteSoporte.ganancia_total)}</strong>
                </div>

                <div className="cart-items">
                  {reporteSoporte.items.length === 0 ? (
                    <p className="muted">Sin registros en el rango seleccionado.</p>
                  ) : (
                    reporteSoporte.items.map((t, idx) => (
                      <div className="cart-row" key={t.id_tecnico ?? idx}>
                        <div>
                          <strong>#{idx + 1} · {t.tecnico}</strong>
                          <small style={{ display: 'block', color: 'var(--muted)' }}>
                            Soportes realizados: {t.cantidad_soportes}
                          </small>
                        </div>
                        <strong>{formatoCOP(t.ganancia)}</strong>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {seccion && seccion !== 'admin' && (
          <section className="panel-box">
            <div className="panel-head">
              <div>
                <h2>{TITULOS[seccion][0]}</h2>
                <small className="muted">{TITULOS[seccion][1]}</small>
              </div>
              <div className="section-controls">
                <input
                  type="search"
                  placeholder="Buscar en esta sección..."
                  value={buscar}
                  onChange={(e) => setBuscar(e.target.value)}
                />
                <button
                  className="btn-3d btn-3d-ghost"
                  type="button"
                  onClick={() => {
                    setSeccion(null);
                    setBuscar('');
                  }}
                >
                  Volver
                </button>
              </div>
            </div>

            <div className="grid-productos">
              {productos.length === 0 ? (
                <p className="muted">No hay artículos registrados en esta categoría.</p>
              ) : (
                productos.map((p) => (
                  <article className="prod-card" key={p.id_producto}>
                    <div className="prod-thumb">
                      <img
                        src={p.imagen_url || 'assets/img/default.png'}
                        alt={p.nombre}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = 'assets/img/default.png';
                        }}
                      />
                    </div>
                    <div>
                      <small className="muted">Stock: {p.stock}</small>
                      <h3>{p.nombre}</h3>
                      <p className="muted" style={{ fontSize: '13px' }}>
                        {p.caracteristicas}
                      </p>
                    </div>
                    <div>
                      <p className="prod-price">{formatoCOP(p.precio_venta)}</p>
                      {seccion === 'soporte' ? (
                        <button
                          className="btn-3d btn-3d-accent"
                          style={{ width: '100%' }}
                          type="button"
                          onClick={() => {
                            const form = document.querySelector('.support-box form');
                            if (form) {
                              const asuntoInput = form.querySelector('input[name="asunto"]');
                              if (asuntoInput && !asuntoInput.value) {
                                asuntoInput.value = p.nombre;
                              }
                              form.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              const primerInput = form.querySelector('input[name="nombre"]');
                              if (primerInput) primerInput.focus();
                            }
                          }}
                        >
                          Por favor diligenciar formulario que aparece a continuación
                        </button>
                      ) : (
                        <button
                          className="btn-3d btn-3d-accent"
                          style={{ width: '100%' }}
                          disabled={Number(p.stock) <= 0}
                          onClick={() => comprarProducto(p)}
                        >
                          {Number(p.stock) <= 0 ? 'Sin stock' : 'Comprar'}
                        </button>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>

            {seccion === 'soporte' && (
              <div className="support-box">
                <h3>Agendar solicitud de soporte técnico</h3>
                <form className="grid-form" onSubmit={registrarSoporte}>
                  <input type="text" name="nombre" placeholder="Tu nombre" required />
                  <input type="email" name="correo" placeholder="Correo electrónico" required />
                  <input type="number" name="id_orden" min="1" placeholder="ID orden (opcional)" />
                  <input type="date" name="fecha_atencion" required />
                  <select name="franja_horaria" required>
                    <option value="manana">Mañana</option>
                    <option value="tarde">Tarde</option>
                  </select>
                  <input type="text" name="asunto" placeholder="Asunto" required />
                  <textarea
                    name="descripcion"
                    className="span-2"
                    rows="3"
                    placeholder="Descripción del problema"
                    required
                  />
                  <button className="btn-3d btn-3d-accent span-2" type="submit">
                    Registrar ticket
                  </button>
                </form>
                {msgSoporte.texto && (
                  <p className={`feedback ${msgSoporte.tipo}`}>{msgSoporte.texto}</p>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="footer-contacto">
        <div className="container footer-grid">
          <div>
            <strong>Más información</strong>
            <p>Ventas: +57 (601) 555-0148 · info@newtech-demo.local</p>
          </div>
          <div>
            <strong>Soporte y garantías</strong>
            <p>Mesa de ayuda: +57 300-555-0192 · soporte@newtech-demo.local</p>
          </div>
          <div>
            <strong>Atención empresarial</strong>
            <p>PBX: +57 (601) 555-0175 · Lun-Sáb 8:00 a. m. - 6:00 p. m.</p>
          </div>
        </div>
      </footer>

      {itemAgregado && (
        <aside className="modal">
          <div className="modal-box modal-box-small">
            <div className="modal-head">
              <h3>Agregado al carrito</h3>
              <button className="btn-icon" type="button" onClick={() => setItemAgregado(null)}>
                ×
              </button>
            </div>
            <p className="muted">{itemAgregado} se añadió a tu carrito.</p>
            <div className="modal-actions">
              <button
                className="btn-3d btn-3d-ghost"
                type="button"
                onClick={() => setItemAgregado(null)}
              >
                Seguir comprando
              </button>
              <button
                className="btn-3d btn-3d-accent"
                type="button"
                onClick={() => {
                  setItemAgregado(null);
                  setMostrarCarrito(true);
                }}
              >
                Ir al carrito
              </button>
            </div>
          </div>
        </aside>
      )}

      {mostrarCarrito && (
        <aside className="modal">
          <div className="modal-box">
            <div className="modal-head">
              <h3>Carrito y facturación</h3>
              <button className="btn-icon" type="button" onClick={() => setMostrarCarrito(false)}>
                ×
              </button>
            </div>
            <div className="cart-items">
              {carrito.length === 0 ? (
                <p className="muted">El carrito está vacío.</p>
              ) : (
                carrito.map((i) => (
                  <div className="cart-row" key={i.id_producto}>
                    <div>
                      <strong>{i.nombre}</strong>
                      <small style={{ display: 'block', color: 'var(--muted)' }}>
                        {i.cantidad} x {formatoCOP(i.precio_venta)}
                      </small>
                    </div>
                    <button
                      className="btn-3d btn-3d-ghost"
                      type="button"
                      onClick={() => quitarItem(i.id_producto)}
                    >
                      Quitar
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="cart-total">
              <span>Total</span>
              <strong>{formatoCOP(totalMonto)}</strong>
            </div>
            <form className="stack-form" onSubmit={confirmarOrden}>
              <input type="text" name="nombre_cliente" placeholder="Nombre" required />
              <input type="text" name="apellido_cliente" placeholder="Apellido" required />
              <input
                type="email"
                name="correo_factura"
                placeholder="Correo para factura"
                required
              />
              <input type="text" name="telefono_contacto" placeholder="Teléfono" required />
              <input type="text" name="direccion_envio" placeholder="Dirección de envío" required />
              <button className="btn-3d btn-3d-accent" type="submit">
                Confirmar orden
              </button>
            </form>
            {msgCheckout.texto && (
              <p className={`feedback ${msgCheckout.tipo}`}>{msgCheckout.texto}</p>
            )}
          </div>
        </aside>
      )}

      {facturaModal && (
        <div className="modal" onClick={() => setFacturaModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <p className="invoice-thanks">¡Gracias por tu compra!</p>
                <small className="muted">
                  Orden #{facturaModal.idOrden} · {facturaModal.fecha}
                </small>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setFacturaModal(null)}
              >
                ×
              </button>
            </div>

            <div className="invoice-meta">
              <div><strong>Comprador:</strong> {facturaModal.cliente.nombre} {facturaModal.cliente.apellido}</div>
              <div><strong>Correo:</strong> {facturaModal.cliente.correo}</div>
              <div><strong>Teléfono:</strong> {facturaModal.cliente.telefono}</div>
              <div><strong>Dirección de envío:</strong> {facturaModal.cliente.direccion}</div>
            </div>

            <div className="cart-items" style={{ marginTop: '12px' }}>
              {facturaModal.items.map((it, idx) => (
                <div className="cart-row" key={idx}>
                  <span>{it.nombre} × {it.cantidad}</span>
                  <strong>{formatoCOP(Number(it.precio_venta) * Number(it.cantidad))}</strong>
                </div>
              ))}
            </div>

            <div className="cart-total">
              <span>Total pagado</span>
              <strong>{formatoCOP(facturaModal.total)}</strong>
            </div>

            <button
              type="button"
              className="btn-3d btn-3d-accent"
              style={{ width: '100%', marginTop: '14px' }}
              onClick={() => setFacturaModal(null)}
            >
              Salir del carrito
            </button>
          </div>
        </div>
      )}

      {ticketModal && (
        <div className="modal" onClick={() => setTicketModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <p className="invoice-thanks">¡Solicitud de soporte agendada!</p>
                <small className="muted">
                  Ticket #{ticketModal.id_ticket} · Técnico asignado: {ticketModal.tecnico}
                </small>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setTicketModal(null)}
              >
                ×
              </button>
            </div>

            <div className="invoice-meta">
              <div><strong>Técnico asignado:</strong> {ticketModal.tecnico}</div>
              <div><strong>Nombre:</strong> {ticketModal.nombre}</div>
              <div><strong>Correo:</strong> {ticketModal.correo}</div>
              <div><strong>ID orden:</strong> {ticketModal.id_orden}</div>
              <div><strong>Fecha de atención:</strong> {ticketModal.fecha_atencion}</div>
              <div><strong>Franja horaria:</strong> {ticketModal.franja_horaria}</div>
              <div><strong>Asunto:</strong> {ticketModal.asunto}</div>
              <div><strong>Descripción:</strong> {ticketModal.descripcion}</div>
            </div>

            <button
              type="button"
              className="btn-3d btn-3d-accent"
              style={{ width: '100%', marginTop: '14px' }}
              onClick={() => setTicketModal(null)}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {mostrarLogin && (
        <aside className="modal">
          <div className="modal-box modal-box-small">
            <div className="modal-head">
              <h3>Iniciar sesión</h3>
              <button className="btn-icon" type="button" onClick={() => setMostrarLogin(false)}>
                ×
              </button>
            </div>
            <form className="stack-form" onSubmit={manejarLogin}>
              <input
                type="email"
                name="correo"
                defaultValue="admin@newtech.local"
                required
              />
              <input type="password" name="password" defaultValue="1234" required />
              <button className="btn-3d btn-3d-accent" type="submit">
                Entrar
              </button>
            </form>
            {msgLogin.texto && (
              <p className={`feedback ${msgLogin.tipo}`}>{msgLogin.texto}</p>
            )}
          </div>
        </aside>
      )}
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);