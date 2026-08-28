import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { StockBadge } from '../components/StockBadge.tsx';
import {
  Layers,
  Plus,
  Search,
  Edit2,
  Sliders,
  History,
  AlertTriangle,
  Loader2,
  X,
  Check,
  Package,
} from 'lucide-react';
import { ComponentItem, StockMovement } from '../types.ts';

export const ComponentsView: React.FC = () => {
  const { token, isAdmin } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal States
  const [editingComp, setEditingComp] = useState<ComponentItem | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isSubmittingComp, setIsSubmittingComp] = useState(false);

  // Form Fields for Edit/Create Component
  const [compName, setCompName] = useState('');
  const [compCategory, setCompCategory] = useState('Flores Principales');
  const [compDesc, setCompDesc] = useState('');
  const [compPrice, setCompPrice] = useState<number>(0);
  const [compInitialStock, setCompInitialStock] = useState<number>(0);
  const [compMinStock, setCompMinStock] = useState<number>(5);
  const [compUnit, setCompUnit] = useState('Tallo');
  const [compStatus, setCompStatus] = useState<'Activo' | 'Inactivo'>('Activo');

  // Adjust Stock Modal State
  const [adjustingComp, setAdjustingComp] = useState<ComponentItem | null>(null);
  const [newStockValue, setNewStockValue] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState('');
  const [isSubmittingAdjust, setIsSubmittingAdjust] = useState(false);

  // Stock History Modal State
  const [historyComp, setHistoryComp] = useState<ComponentItem | null>(null);
  const [historyLogs, setHistoryLogs] = useState<StockMovement[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const fetchComponents = async () => {
    try {
      setIsLoading(true);
      const query = new URLSearchParams({
        search,
        categoria: categoryFilter,
        estado: statusFilter,
      });
      const res = await fetch(`/api/components?${query.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setComponents(json.components || []);
      }
    } catch (e) {
      console.error('Error fetching components:', e);
      showError('No se pudieron cargar los componentes.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComponents();
  }, [search, categoryFilter, statusFilter, token]);

  const openCreateModal = () => {
    setIsCreatingNew(true);
    setEditingComp(null);
    setCompName('');
    setCompCategory('Flores Principales');
    setCompDesc('');
    setCompPrice(15);
    setCompInitialStock(50);
    setCompMinStock(5);
    setCompUnit('Tallo');
    setCompStatus('Activo');
  };

  const openEditModal = (comp: ComponentItem) => {
    setEditingComp(comp);
    setIsCreatingNew(false);
    setCompName(comp.nombre);
    setCompCategory(comp.categoria);
    setCompDesc(comp.descripcion || '');
    setCompPrice(comp.precio);
    setCompMinStock(comp.stock_minimo);
    setCompUnit(comp.unidad_medida);
    setCompStatus(comp.estado);
  };

  const handleSaveComponent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim()) {
      showWarning('El nombre del componente es obligatorio.');
      return;
    }

    try {
      setIsSubmittingComp(true);
      const isNew = !editingComp;
      const url = isNew ? '/api/components' : `/api/components/${editingComp.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const payload: any = {
        nombre: compName.trim(),
        categoria: compCategory.trim(),
        descripcion: compDesc.trim(),
        precio: Number(compPrice),
        stock_minimo: Number(compMinStock),
        unidad_medida: compUnit.trim(),
        estado: compStatus,
      };

      if (isNew) {
        payload.stock_disponible = Number(compInitialStock);
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al guardar el componente.');
      } else {
        showSuccess(json.message || (isNew ? 'Componente creado correctamente.' : 'Componente actualizado correctamente.'));
        setEditingComp(null);
        setIsCreatingNew(false);
        fetchComponents();
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsSubmittingComp(false);
    }
  };

  const openAdjustStockModal = (comp: ComponentItem) => {
    setAdjustingComp(comp);
    setNewStockValue(comp.stock_disponible);
    setAdjustReason('');
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingComp) return;

    if (newStockValue < 0) {
      showWarning('El stock no puede ser negativo.');
      return;
    }
    if (!adjustReason.trim()) {
      showWarning('Debe ingresar el motivo de ajuste para mantener la trazabilidad.');
      return;
    }

    try {
      setIsSubmittingAdjust(true);
      const res = await fetch(`/api/components/${adjustingComp.id}/adjust-stock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nuevaExistencia: newStockValue,
          motivo: adjustReason.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al ajustar stock.');
      } else {
        showSuccess('Existencias ajustadas y trazabilidad registrada.');
        setAdjustingComp(null);
        fetchComponents();
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsSubmittingAdjust(false);
    }
  };

  const openHistoryModal = async (comp: ComponentItem) => {
    setHistoryComp(comp);
    try {
      setIsLoadingHistory(true);
      const res = await fetch(`/api/components/${comp.id}/stock-history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setHistoryLogs(json.history || []);
      }
    } catch (e) {
      showError('No se pudo cargar el historial.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const categories = Array.from(new Set(components.map(c => c.categoria))).filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#8E315E]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display">
              Catálogo de Flores y Componentes
            </h1>
          </div>
          <p className="text-xs text-[#6D5C64] mt-0.5">
            Control de inventario, stock disponible y trazabilidad de movimientos
          </p>
        </div>

        {isAdmin && (
          <button
            id="btn-create-component"
            onClick={openCreateModal}
            className="bg-[#8E315E] hover:bg-[#7A294F] text-white font-semibold py-2 px-3.5 rounded-lg shadow-xs flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Nuevo Componente</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-[#FBDAE3] p-3 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#6D5C64] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-component-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por flor, categoría..."
            className="w-full text-xs pl-8 pr-2.5 py-1.5 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/40 text-[#3A2D33]"
          />
        </div>

        <div>
          <select
            id="select-component-category"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/40 text-[#3A2D33] font-medium"
          >
            <option value="">Todas las categorías</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            id="select-component-status"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/40 text-[#3A2D33] font-medium"
          >
            <option value="">Todos los estados</option>
            <option value="Activo">Solo Activos</option>
            <option value="Inactivo">Inactivos</option>
          </select>
        </div>
      </div>

      {/* Components Grid / Table */}
      <div className="bg-white rounded-xl border border-[#FBDAE3] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#8E315E] mb-2" />
            <p className="text-xs text-[#6D5C64]">Cargando catálogo...</p>
          </div>
        ) : components.length === 0 ? (
          <div className="text-center py-12 px-4">
            <Layers className="w-10 h-10 text-[#FBDAE3] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-[#3A2D33]">No se encontraron componentes</h3>
            <p className="text-xs text-[#6D5C64] mt-0.5">
              No hay flores o elementos con los criterios seleccionados.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7FA] border-b border-[#FBDAE3] text-[#6D5C64] font-bold text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Nombre y Categoría</th>
                  <th className="py-2.5 px-3">Precio Unitario</th>
                  <th className="py-2.5 px-3">Disponibilidad</th>
                  <th className="py-2.5 px-3">Mínimo</th>
                  <th className="py-2.5 px-3">Estado</th>
                  <th className="py-2.5 px-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FBDAE3]/40 text-[#3A2D33]">
                {components.map(comp => (
                  <tr key={comp.id} className="hover:bg-[#FFF7FA]/60 transition-colors">
                    {/* Name */}
                    <td className="py-2 px-3">
                      <div className="font-bold text-[#3A2D33] text-xs">{comp.nombre}</div>
                      <div className="text-[10px] text-[#6D5C64]">{comp.categoria} • {comp.unidad_medida}</div>
                    </td>

                    {/* Price */}
                    <td className="py-2 px-3 font-bold text-[#8E315E]">
                      ${comp.precio.toFixed(2)}
                    </td>

                    {/* Stock */}
                    <td className="py-2 px-3">
                      <StockBadge
                        stock={comp.stock_disponible}
                        minStock={comp.stock_minimo}
                        unit={comp.unidad_medida}
                      />
                    </td>

                    {/* Min Stock */}
                    <td className="py-2 px-3 text-[#6D5C64] text-xs">
                      {comp.stock_minimo} {comp.unidad_medida}
                    </td>

                    {/* Status */}
                    <td className="py-2 px-3">
                      <span
                        className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          comp.estado === 'Activo'
                            ? 'bg-[#65733D]/10 text-[#65733D]'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {comp.estado}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-2 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {isAdmin && (
                          <>
                            <button
                              id={`btn-edit-comp-${comp.id}`}
                              onClick={() => openEditModal(comp)}
                              title="Editar datos del componente"
                              className="p-1 rounded-md border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#8E315E] transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>

                            <button
                              id={`btn-adjust-stock-${comp.id}`}
                              onClick={() => openAdjustStockModal(comp)}
                              title="Ajustar existencia"
                              className="p-1 rounded-md border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#65733D] transition-colors cursor-pointer"
                            >
                              <Sliders className="w-3 h-3" />
                            </button>
                          </>
                        )}

                        <button
                          id={`btn-history-stock-${comp.id}`}
                          onClick={() => openHistoryModal(comp)}
                          title="Ver historial de movimientos"
                          className="p-1 rounded-md border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#6D5C64] transition-colors cursor-pointer"
                        >
                          <History className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT METADATA MODAL */}
      {(isCreatingNew || !!editingComp) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => {
              setIsCreatingNew(false);
              setEditingComp(null);
            }}
          />
          <div className="relative bg-white rounded-xl max-w-lg w-full p-4 sm:p-5 shadow-lg border border-[#FBDAE3] z-10 space-y-3">
            <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-2.5">
              <h3 className="text-sm font-bold text-[#3A2D33] font-display">
                {isCreatingNew ? 'Nuevo Componente en Catálogo' : `Editar Componente: ${editingComp?.nombre}`}
              </h3>
              <button
                onClick={() => {
                  setIsCreatingNew(false);
                  setEditingComp(null);
                }}
                className="p-1 rounded-md text-[#6D5C64] hover:bg-[#FFF7FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveComponent} className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#3A2D33] mb-1">Nombre del Componente / Flor *</label>
                <input
                  id="input-comp-name"
                  type="text"
                  value={compName}
                  onChange={e => setCompName(e.target.value)}
                  placeholder="Ej: Rosas Rojas Selección"
                  className="w-full p-2 rounded-lg border border-[#FBDAE3] outline-none text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Categoría</label>
                  <select
                    id="select-comp-category-form"
                    value={compCategory}
                    onChange={e => setCompCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none bg-white"
                  >
                    <option value="Flores Principales">Flores Principales</option>
                    <option value="Follajes y Verdes">Follajes y Verdes</option>
                    <option value="Bases y Floreros">Bases y Floreros</option>
                    <option value="Listones y Envolturas">Listones y Envolturas</option>
                    <option value="Adicionales">Adicionales</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Unidad de Medida</label>
                  <input
                    id="input-comp-unit"
                    type="text"
                    value={compUnit}
                    onChange={e => setCompUnit(e.target.value)}
                    placeholder="Ej: Tallo, Paquete, Pieza..."
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Precio Unitario ($) *</label>
                  <input
                    id="input-comp-price"
                    type="number"
                    step="0.5"
                    min={0}
                    value={compPrice}
                    onChange={e => setCompPrice(parseFloat(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none font-bold text-[#8E315E]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Stock Mínimo (Alerta)</label>
                  <input
                    id="input-comp-min-stock"
                    type="number"
                    min={0}
                    value={compMinStock}
                    onChange={e => setCompMinStock(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  />
                </div>
              </div>

              {isCreatingNew && (
                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Stock Inicial Disponible</label>
                  <input
                    id="input-comp-initial-stock"
                    type="number"
                    min={0}
                    value={compInitialStock}
                    onChange={e => setCompInitialStock(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none font-semibold text-[#65733D]"
                  />
                </div>
              )}

              {!isCreatingNew && (
                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Estado</label>
                  <select
                    id="select-comp-status-form"
                    value={compStatus}
                    onChange={e => setCompStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none bg-white font-medium"
                  >
                    <option value="Activo">Activo (Disponible para pedidos)</option>
                    <option value="Inactivo">Inactivo (Ocultar)</option>
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FBDAE3]/50">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setEditingComp(null);
                  }}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingComp}
                  className="px-5 py-2 rounded-xl bg-[#8E315E] text-white text-xs font-bold shadow-md hover:bg-[#7A294F] flex items-center gap-1.5"
                >
                  {isSubmittingComp ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL (Separate modal with reason requirement) */}
      {adjustingComp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => setAdjustingComp(null)}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#FBDAE3] z-10 space-y-4">
            <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#3A2D33] font-display">
                  Ajustar Existencia de Inventario
                </h3>
                <p className="text-xs text-[#6D5C64]">{adjustingComp.nombre}</p>
              </div>
              <button
                onClick={() => setAdjustingComp(null)}
                className="p-1 rounded-lg text-[#6D5C64] hover:bg-[#FFF7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#FFF7FA] p-3 rounded-xl border border-[#FBDAE3] text-xs flex justify-between">
              <span className="text-[#6D5C64]">Stock actual registrado:</span>
              <span className="font-bold text-[#3A2D33]">
                {adjustingComp.stock_disponible} {adjustingComp.unidad_medida}
              </span>
            </div>

            <form onSubmit={handleAdjustStock} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Nueva Existencia Real ({adjustingComp.unidad_medida}) *
                </label>
                <input
                  id="input-adjust-stock-value"
                  type="number"
                  min={0}
                  value={newStockValue}
                  onChange={e => setNewStockValue(parseInt(e.target.value) || 0)}
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none font-bold text-[#65733D] text-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Motivo o Justificación del Ajuste *
                </label>
                <textarea
                  id="input-adjust-stock-reason"
                  rows={3}
                  value={adjustReason}
                  onChange={e => setAdjustReason(e.target.value)}
                  placeholder="Ej: Conteo físico mensual, merma por flor marchita, llegada de nueva carga..."
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FBDAE3]/50">
                <button
                  type="button"
                  onClick={() => setAdjustingComp(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAdjust}
                  className="px-5 py-2 rounded-xl bg-[#65733D] hover:bg-[#525e31] text-white text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  {isSubmittingAdjust ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Actualizando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardar Ajuste</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STOCK HISTORY MODAL */}
      {historyComp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => setHistoryComp(null)}
          />
          <div className="relative bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-[#FBDAE3] z-10 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#3A2D33] font-display">
                  Trazabilidad de Existencias
                </h3>
                <p className="text-xs text-[#6D5C64]">{historyComp.nombre}</p>
              </div>
              <button
                onClick={() => setHistoryComp(null)}
                className="p-1 rounded-lg text-[#6D5C64] hover:bg-[#FFF7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {isLoadingHistory ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-[#8E315E]" />
                </div>
              ) : historyLogs.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#6D5C64]">
                  No hay movimientos registrados para este componente.
                </div>
              ) : (
                <div className="space-y-2">
                  {historyLogs.map(log => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl border border-[#FBDAE3] bg-[#FFF7FA]/50 text-xs flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#3A2D33]">
                            {log.tipo_movimiento.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[10px] text-[#6D5C64]">
                            Ref: {log.referencia_id}
                          </span>
                        </div>
                        <div className="text-[#6D5C64] mt-0.5">{log.motivo}</div>
                        <div className="text-[10px] text-[#6D5C64] mt-1">
                          {new Date(log.created_at).toLocaleString()} • Por: {log.usuario_nombre}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`font-bold text-sm ${
                            log.cantidad_cambio >= 0 ? 'text-[#65733D]' : 'text-[#9B2C2C]'
                          }`}
                        >
                          {log.cantidad_cambio >= 0 ? `+${log.cantidad_cambio}` : log.cantidad_cambio}
                        </div>
                        <div className="text-[10px] text-[#6D5C64]">
                          {log.cantidad_anterior} → {log.cantidad_nueva}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#FBDAE3]/50 text-right">
              <button
                onClick={() => setHistoryComp(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-[#3A2D33]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
