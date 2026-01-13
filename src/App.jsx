import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { PlusCircle, TrendingUp, TrendingDown, DollarSign, Calendar, Tag, Home, List, AlertCircle, Wallet, CreditCard, Edit2, Trash2 } from 'lucide-react';

// ============================================
// CONFIGURACIÓN DE SUPABASE
// ============================================
const SUPABASE_URL = 'https://dmemlyfgjjwntocuxakl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zGyNJh9eSOkn4OxeyIDxMw_ez2b5ztB';

// ============================================
// CLIENTE SUPABASE CON FETCH
// ============================================
const supabaseClient = {
  // MOVIMIENTOS
  async getAllMovimientos() {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/movimientos?select=*&order=fecha.desc`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      }
    });
    return response.json();
  },

  async insertMovimiento(data) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/movimientos`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  async deleteMovimiento(id) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/movimientos?id=eq.${id}`, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      }
    });
    return response.ok;
  },

  // CUENTAS
  async getAllCuentas() {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/cuentas?select=*&order=created_at.desc`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      }
    });
    return response.json();
  },

  async insertCuenta(data) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/cuentas`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  async updateCuenta(id, data) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/cuentas?id=eq.${id}`, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  async deleteCuenta(id) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/cuentas?id=eq.${id}`, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      }
    });
    return response.ok;
  }
};

// ============================================
// PALETA DE COLORES DINÁMICA
// ============================================
const generarColorUnico = (index, total) => {
  const hue = (index * 360 / total) % 360;
  const saturation = 65 + (index % 3) * 10;
  const lightness = 50 + (index % 2) * 10;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

// ============================================
// COMPONENTE PRINCIPAL
// ============================================
const FinanceApp = () => {
  const [vistaActual, setVistaActual] = useState('dashboard');
  const [movimientos, setMovimientos] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarFormularioCuenta, setMostrarFormularioCuenta] = useState(false);
  const [error, setError] = useState(null);
  const [cuentaEditando, setCuentaEditando] = useState(null);
  
  // Estados del formulario de movimientos
  const [nuevoMovimiento, setNuevoMovimiento] = useState({
    tipo: 'gasto',
    monto: '',
    categoria: '',
    fecha: new Date().toISOString().split('T')[0],
    descripcion: ''
  });

  // Estados del formulario de cuentas
  const [nuevaCuenta, setNuevaCuenta] = useState({
    nombre: '',
    tipo: 'banco',
    saldo: '',
    moneda: 'USD',
    icono: '🏦'
  });

  const configuracionValida = SUPABASE_URL !== 'https://tuproyecto.supabase.co' && 
                              SUPABASE_ANON_KEY !== 'tu-anon-key-aqui';

  // ============================================
  // CARGAR DATOS
  // ============================================
  const cargarDatos = async () => {
    if (!configuracionValida) {
      setCargando(false);
      setError('Por favor, configura tus credenciales de Supabase en el código');
      return;
    }

    try {
      setCargando(true);
      setError(null);
      
      const [dataMovimientos, dataCuentas] = await Promise.all([
        supabaseClient.getAllMovimientos(),
        supabaseClient.getAllCuentas()
      ]);
      
      if (Array.isArray(dataMovimientos)) setMovimientos(dataMovimientos);
      if (Array.isArray(dataCuentas)) setCuentas(dataCuentas);
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al conectar con Supabase. Verifica tu configuración.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // ============================================
  // FUNCIONES DE MOVIMIENTOS
  // ============================================
  const guardarMovimiento = async () => {
    if (!nuevoMovimiento.monto || !nuevoMovimiento.categoria) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    try {
      const data = await supabaseClient.insertMovimiento({
        tipo: nuevoMovimiento.tipo,
        monto: parseFloat(nuevoMovimiento.monto),
        categoria: nuevoMovimiento.categoria,
        fecha: nuevoMovimiento.fecha,
        descripcion: nuevoMovimiento.descripcion || null
      });

      if (Array.isArray(data) && data.length > 0) {
        setMovimientos([data[0], ...movimientos]);
        setNuevoMovimiento({
          tipo: 'gasto',
          monto: '',
          categoria: '',
          fecha: new Date().toISOString().split('T')[0],
          descripcion: ''
        });
        setMostrarFormulario(false);
        alert('✅ Movimiento guardado exitosamente!');
      }
    } catch (err) {
      console.error('Error al guardar:', err);
      alert('❌ Error al guardar el movimiento');
    }
  };

  const eliminarMovimiento = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este movimiento?')) return;

    try {
      const success = await supabaseClient.deleteMovimiento(id);
      if (success) {
        setMovimientos(movimientos.filter(m => m.id !== id));
        alert('✅ Movimiento eliminado');
      }
    } catch (err) {
      console.error('Error al eliminar:', err);
      alert('❌ Error al eliminar el movimiento');
    }
  };

  // ============================================
  // FUNCIONES DE CUENTAS
  // ============================================
  const guardarCuenta = async () => {
    if (!nuevaCuenta.nombre || !nuevaCuenta.saldo) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    try {
      if (cuentaEditando) {
        // Actualizar cuenta existente
        const data = await supabaseClient.updateCuenta(cuentaEditando.id, {
          nombre: nuevaCuenta.nombre,
          tipo: nuevaCuenta.tipo,
          saldo: parseFloat(nuevaCuenta.saldo),
          moneda: nuevaCuenta.moneda,
          icono: nuevaCuenta.icono,
          updated_at: new Date().toISOString()
        });

        if (Array.isArray(data) && data.length > 0) {
          setCuentas(cuentas.map(c => c.id === cuentaEditando.id ? data[0] : c));
          alert('✅ Cuenta actualizada!');
        }
      } else {
        // Crear nueva cuenta
        const data = await supabaseClient.insertCuenta({
          nombre: nuevaCuenta.nombre,
          tipo: nuevaCuenta.tipo,
          saldo: parseFloat(nuevaCuenta.saldo),
          moneda: nuevaCuenta.moneda,
          icono: nuevaCuenta.icono
        });

        if (Array.isArray(data) && data.length > 0) {
          setCuentas([data[0], ...cuentas]);
          alert('✅ Cuenta creada exitosamente!');
        }
      }

      setNuevaCuenta({
        nombre: '',
        tipo: 'banco',
        saldo: '',
        moneda: 'USD',
        icono: '🏦'
      });
      setCuentaEditando(null);
      setMostrarFormularioCuenta(false);
    } catch (err) {
      console.error('Error al guardar cuenta:', err);
      alert('❌ Error al guardar la cuenta');
    }
  };

  const editarCuenta = (cuenta) => {
    setCuentaEditando(cuenta);
    setNuevaCuenta({
      nombre: cuenta.nombre,
      tipo: cuenta.tipo,
      saldo: cuenta.saldo.toString(),
      moneda: cuenta.moneda,
      icono: cuenta.icono
    });
    setMostrarFormularioCuenta(true);
  };

  const eliminarCuenta = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta cuenta?')) return;

    try {
      const success = await supabaseClient.deleteCuenta(id);
      if (success) {
        setCuentas(cuentas.filter(c => c.id !== id));
        alert('✅ Cuenta eliminada');
      }
    } catch (err) {
      console.error('Error al eliminar:', err);
      alert('❌ Error al eliminar la cuenta');
    }
  };

  // ============================================
  // CÁLCULOS
  // ============================================
  const totalIngresos = movimientos
    .filter(m => m.tipo === 'ingreso')
    .reduce((sum, m) => sum + (m.monto || 0), 0);

  const totalGastos = movimientos
    .filter(m => m.tipo === 'gasto')
    .reduce((sum, m) => sum + (m.monto || 0), 0);

  const balance = totalIngresos - totalGastos;

  const totalEnCuentas = cuentas.reduce((sum, c) => sum + (c.saldo || 0), 0);

  const gastosPorCategoria = movimientos
    .filter(m => m.tipo === 'gasto')
    .reduce((acc, m) => {
      acc[m.categoria] = (acc[m.categoria] || 0) + (m.monto || 0);
      return acc;
    }, {});

  const datosGraficoPastel = Object.entries(gastosPorCategoria).map(([categoria, monto]) => ({
    name: categoria,
    value: monto
  }));

  const coloresUnicos = datosGraficoPastel.map((_, index) => 
    generarColorUnico(index, datosGraficoPastel.length)
  );

  // ============================================
  // ICONOS PREDEFINIDOS
  // ============================================
  const iconosDisponibles = ['🏦', '💳', '💰', '🏧', '📱', '💵', '🪙', '💎', '🎯', '🔑'];
  const tiposCuenta = [
    { value: 'banco', label: 'Banco' },
    { value: 'efectivo', label: 'Efectivo' },
    { value: 'digital', label: 'Billetera Digital' },
    { value: 'inversiones', label: 'Inversiones' },
    { value: 'ahorro', label: 'Ahorro' }
  ];

  // ============================================
  // PANTALLA DE CONFIGURACIÓN
  // ============================================
  if (!configuracionValida) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8">
          <div className="flex items-center space-x-3 mb-6">
            <AlertCircle className="w-8 h-8 text-yellow-500" />
            <h1 className="text-2xl font-bold text-gray-800">Configuración Requerida</h1>
          </div>
          
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <p className="text-yellow-800 font-semibold mb-2">⚠️ Configura tus credenciales de Supabase</p>
            <p className="text-yellow-700 text-sm">Reemplaza SUPABASE_URL y SUPABASE_ANON_KEY en el código.</p>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-blue-800 text-sm mb-3">
              💡 <strong>Tablas necesarias:</strong>
            </p>
            <ul className="text-blue-700 text-sm space-y-1 list-disc list-inside">
              <li><strong>movimientos:</strong> id, tipo, monto, categoria, fecha, descripcion, created_at</li>
              <li><strong>cuentas:</strong> id, nombre, tipo, saldo, moneda, icono, created_at, updated_at</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // COMPONENTE: DASHBOARD
  // ============================================
  const Dashboard = () => (
    <div className="space-y-6 pb-24">
      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Ingresos</p>
              <p className="text-3xl font-bold mt-2">${totalIngresos.toFixed(2)}</p>
            </div>
            <TrendingUp className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Total Gastos</p>
              <p className="text-3xl font-bold mt-2">${totalGastos.toFixed(2)}</p>
            </div>
            <TrendingDown className="w-12 h-12 opacity-80" />
          </div>
        </div>

        <div className={`bg-gradient-to-br ${balance >= 0 ? 'from-blue-500 to-blue-600' : 'from-orange-500 to-orange-600'} rounded-xl p-6 text-white shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Balance</p>
              <p className="text-3xl font-bold mt-2">${balance.toFixed(2)}</p>
            </div>
            <DollarSign className="w-12 h-12 opacity-80" />
          </div>
        </div>
      </div>

      {/* Resumen de Cuentas */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Wallet className="w-8 h-8" />
            <div>
              <p className="text-purple-100 text-sm">Total en Cuentas</p>
              <p className="text-3xl font-bold">${totalEnCuentas.toFixed(2)}</p>
            </div>
          </div>
          <button
            onClick={() => setVistaActual('cuentas')}
            className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-purple-50 transition"
          >
            Ver Cuentas
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
          {cuentas.slice(0, 4).map(cuenta => (
            <div key={cuenta.id} className="bg-white bg-opacity-20 rounded-lg p-3 backdrop-blur-sm">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-2xl">{cuenta.icono}</span>
                <p className="text-white text-xs font-semibold truncate">{cuenta.nombre}</p>
              </div>
              <p className="text-white font-bold">${cuenta.saldo.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Gráficos */}
      {datosGraficoPastel.length > 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Gastos por Categoría</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={datosGraficoPastel}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {datosGraficoPastel.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={coloresUnicos[index]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <p className="text-gray-500">No hay gastos registrados aún.</p>
        </div>
      )}

      {/* Movimientos Recientes */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Movimientos Recientes</h3>
        {movimientos.length > 0 ? (
          movimientos.slice(0, 5).map(mov => (
            <div key={mov.id} className="flex items-center justify-between py-3 border-b last:border-b-0">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${mov.tipo === 'ingreso' ? 'bg-green-100' : 'bg-red-100'}`}>
                  {mov.tipo === 'ingreso' ? 
                    <TrendingUp className="w-5 h-5 text-green-600" /> : 
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  }
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{mov.categoria}</p>
                  <p className="text-sm text-gray-500">{new Date(mov.fecha).toLocaleDateString()}</p>
                </div>
              </div>
              <p className={`font-bold ${mov.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                {mov.tipo === 'ingreso' ? '+' : '-'}${mov.monto.toFixed(2)}
              </p>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 py-4">No hay movimientos registrados</p>
        )}
      </div>
    </div>
  );

  // ============================================
  // COMPONENTE: MIS CUENTAS
  // ============================================
  const MisCuentas = () => (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Mis Cuentas</h2>
        <button
          onClick={() => {
            setCuentaEditando(null);
            setNuevaCuenta({
              nombre: '',
              tipo: 'banco',
              saldo: '',
              moneda: 'USD',
              icono: '🏦'
            });
            setMostrarFormularioCuenta(true);
          }}
          className="bg-purple-500 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-purple-600 transition"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Nueva Cuenta</span>
        </button>
      </div>

      {/* Resumen Total */}
      <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-100 text-sm mb-1">Patrimonio Total</p>
            <p className="text-4xl font-bold">${totalEnCuentas.toFixed(2)}</p>
            <p className="text-indigo-100 text-xs mt-2">{cuentas.length} cuenta{cuentas.length !== 1 ? 's' : ''} activa{cuentas.length !== 1 ? 's' : ''}</p>
          </div>
          <Wallet className="w-16 h-16 opacity-80" />
        </div>
      </div>

      {/* Lista de Cuentas */}
      {cuentas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cuentas.map(cuenta => (
            <div key={cuenta.id} className="bg-white rounded-xl shadow-lg p-5 hover:shadow-xl transition">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="text-4xl">{cuenta.icono}</div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">{cuenta.nombre}</h3>
                    <p className="text-sm text-gray-500 capitalize">{cuenta.tipo}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => editarCuenta(cuenta)}
                    className="text-blue-500 hover:text-blue-700 p-2"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => eliminarCuenta(cuenta.id)}
                    className="text-red-500 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-gray-500 text-sm mb-1">Saldo actual</p>
                <p className="text-3xl font-bold text-gray-800">
                  {cuenta.moneda} ${cuenta.saldo.toFixed(2)}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Actualizado: {new Date(cuenta.updated_at || cuenta.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Wallet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No tienes cuentas registradas aún</p>
          <button
            onClick={() => setMostrarFormularioCuenta(true)}
            className="bg-purple-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-600 transition"
          >
            Agregar primera cuenta
          </button>
        </div>
      )}
    </div>
  );

  // ============================================
  // COMPONENTE: LISTA DE MOVIMIENTOS
  // ============================================
  const ListaMovimientos = () => (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Todos los Movimientos</h2>
        <button
          onClick={() => setMostrarFormulario(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-600 transition"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Agregar</span>
        </button>
      </div>

      {movimientos.length > 0 ? (
        movimientos.map(mov => (
          <div key={mov.id} className="bg-white rounded-xl shadow-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <Tag className="w-4 h-4 text-gray-500" />
                  <span className="font-bold text-lg text-gray-800">{mov.categoria}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${mov.tipo === 'ingreso' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {mov.tipo}
                  </span>
                </div>
                {mov.descripcion && (
                  <p className="text-gray-600 text-sm mb-2">{mov.descripcion}</p>
                )}
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(mov.fecha).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-2xl font-bold ${mov.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                  {mov.tipo === 'ingreso' ? '+' : '-'}${mov.monto.toFixed(2)}
                </p>
                <button
                  onClick={() => eliminarMovimiento(mov.id)}
                  className="text-red-500 text-sm hover:text-red-700 mt-2"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <p className="text-gray-500">No hay movimientos registrados aún</p>
        </div>
      )}
    </div>
  );

  // ============================================
  // FORMULARIO: MOVIMIENTOS
  // ============================================
  const FormularioMovimiento = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 max-h-screen overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Nuevo Movimiento</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setNuevoMovimiento({...nuevoMovimiento, tipo: 'ingreso'})}
                className={`py-3 rounded-lg font-semibold transition ${nuevoMovimiento.tipo === 'ingreso' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Ingreso
              </button>
              <button
                onClick={() => setNuevoMovimiento({...nuevoMovimiento, tipo: 'gasto'})}
                className={`py-3 rounded-lg font-semibold transition ${nuevoMovimiento.tipo === 'gasto' ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Gasto
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Monto *</label>
            <input
              type="number"
              step="0.01"
              value={nuevoMovimiento.monto}
              onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, monto: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Categoría *</label>
            <input
              type="text"
              value={nuevoMovimiento.categoria}
              onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, categoria: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ej: Comida, Transporte, Salario..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha</label>
            <input
              type="date"
              value={nuevoMovimiento.fecha}
              onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, fecha: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción (opcional)</label>
            <textarea
              value={nuevoMovimiento.descripcion}
              onChange={(e) => setNuevoMovimiento({...nuevoMovimiento, descripcion: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder="Detalles adicionales..."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => setMostrarFormulario(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
            <button
              onClick={guardarMovimiento}
              className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================
  // FORMULARIO: CUENTAS
  // ============================================
  const FormularioCuenta = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 max-h-screen overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {cuentaEditando ? 'Editar Cuenta' : 'Nueva Cuenta'}
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre de la Cuenta *</label>
            <input
              type="text"
              value={nuevaCuenta.nombre}
              onChange={(e) => setNuevaCuenta({...nuevaCuenta, nombre: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Ej: Banco Santander, Efectivo, PayPal..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Cuenta</label>
            <select
              value={nuevaCuenta.tipo}
              onChange={(e) => setNuevaCuenta({...nuevaCuenta, tipo: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {tiposCuenta.map(tipo => (
                <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Saldo Actual *</label>
            <input
              type="number"
              step="0.01"
              value={nuevaCuenta.saldo}
              onChange={(e) => setNuevaCuenta({...nuevaCuenta, saldo: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Moneda</label>
            <select
              value={nuevaCuenta.moneda}
              onChange={(e) => setNuevaCuenta({...nuevaCuenta, moneda: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="USD">USD - Dólar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="MXN">MXN - Peso Mexicano</option>
              <option value="ARS">ARS - Peso Argentino</option>
              <option value="COP">COP - Peso Colombiano</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Ícono</label>
            <div className="grid grid-cols-5 gap-2">
              {iconosDisponibles.map(icono => (
                <button
                  key={icono}
                  onClick={() => setNuevaCuenta({...nuevaCuenta, icono})}
                  className={`text-3xl p-3 rounded-lg border-2 transition ${nuevaCuenta.icono === icono ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'}`}
                >
                  {icono}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => {
                setMostrarFormularioCuenta(false);
                setCuentaEditando(null);
              }}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Cancelar
            </button>
            <button
              onClick={guardarCuenta}
              className="flex-1 bg-purple-500 text-white py-3 rounded-lg font-semibold hover:bg-purple-600 transition"
            >
              {cuentaEditando ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================
  // RENDER PRINCIPAL
  // ============================================
  if (cargando) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Cargando tus finanzas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md">
          <div className="flex items-center space-x-3 mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
            <h2 className="text-xl font-bold text-gray-800">Error de Conexión</h2>
          </div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={cargarDatos}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">💰 Mis Finanzas</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {vistaActual === 'dashboard' && <Dashboard />}
        {vistaActual === 'cuentas' && <MisCuentas />}
        {vistaActual === 'lista' && <ListaMovimientos />}
      </div>

      {mostrarFormulario && <FormularioMovimiento />}
      {mostrarFormularioCuenta && <FormularioCuenta />}

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => setVistaActual('dashboard')}
              className={`flex flex-col items-center justify-center py-3 transition ${vistaActual === 'dashboard' ? 'text-blue-600' : 'text-gray-500'}`}
            >
              <Home className="w-6 h-6 mb-1" />
              <span className="text-xs font-semibold">Inicio</span>
            </button>

            <button
              onClick={() => setVistaActual('cuentas')}
              className={`flex flex-col items-center justify-center py-3 transition ${vistaActual === 'cuentas' ? 'text-purple-600' : 'text-gray-500'}`}
            >
              <Wallet className="w-6 h-6 mb-1" />
              <span className="text-xs font-semibold">Cuentas</span>
            </button>

            <button
              onClick={() => setMostrarFormulario(true)}
              className="flex flex-col items-center justify-center py-3 text-blue-600 relative"
            >
              <div className="absolute -top-4 bg-blue-500 rounded-full p-3 shadow-lg">
                <PlusCircle className="w-7 h-7 text-white" />
              </div>
              <span className="text-xs font-semibold mt-6">Agregar</span>
            </button>

            <button
              onClick={() => setVistaActual('lista')}
              className={`flex flex-col items-center justify-center py-3 transition ${vistaActual === 'lista' ? 'text-blue-600' : 'text-gray-500'}`}
            >
              <List className="w-6 h-6 mb-1" />
              <span className="text-xs font-semibold">Lista</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default FinanceApp;