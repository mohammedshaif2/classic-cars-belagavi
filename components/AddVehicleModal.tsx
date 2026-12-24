'use client'
import { useState, useEffect } from 'react'
import { X, Upload, Check, RotateCcw, Star, Image as ImageIcon } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { compressImageToWebp } from '@/lib/compressImage'
import { Vehicle } from '@/lib/types'

const STEPS = [
  { id: 1, name: 'Basics', desc: 'Photos, make, model, price' },
  { id: 2, name: 'Specs', desc: 'Engine, body, type details' },
  { id: 3, name: 'Papers', desc: 'RC, insurance, permits' },
  { id: 4, name: 'Condition', desc: 'Rating, tyres, repairs' },
  { id: 5, name: 'Purchase & lot', desc: 'Seller, parking, status' },
]

const DEFAULT_FORM = {
  make: '', model: '', variant: '', year: '', fuel_type: 'Petrol', reg_no: '',
  km: '', price: '',
  transmission: 'Manual', body_type: 'Hatchback', exterior_colour: '', engine_cc: '',
  seating_capacity: '5', previous_owners: '1', emission_norm: 'BS6', mileage: '',
  manufacturing_month: '', airbags: '2', warranty_expiry: '',
  rto_code: '', registration_state: '', registration_expiry: '', chassis_number: '',
  engine_number: '', compliance_details: '', insurance_company: '', insurance_policy_no: '',
  insurance_type: 'Comprehensive', insurance_expiry: '', pucc_number: '', pucc_expiry: '',
  condition_rating: 'Good', condition_description: '', available_keys: '2',
  tyre_brand: 'MRF', tyre_fl: '80', tyre_fr: '80', tyre_rl: '80', tyre_rr: '80', tyre_spare: '80',
  purchase_date: '', purchase_source: 'Direct Seller', seller_name: '', seller_phone: '',
  purchase_price: '', additional_expenses: '0', assigned_employee: '', status: 'Available',
  hide_price: false, hide_marketplace: false,
}

export default function AddVehicleModal({
  open,
  onClose,
  editingVehicle,
  onSaved,
}: {
  open: boolean
  onClose: () => void
  editingVehicle?: Vehicle | null
  onSaved: () => void
}) {
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [primaryIdx, setPrimaryIdx] = useState(0)
  const [form, setForm] = useState(DEFAULT_FORM)

  useEffect(() => {
    if (editingVehicle) {
      setForm({
        ...DEFAULT_FORM,
        make: editingVehicle.make || '',
        model: editingVehicle.model || '',
        variant: editingVehicle.variant || '',
        year: String(editingVehicle.year || ''),
        fuel_type: editingVehicle.fuel_type || 'Petrol',
        reg_no: editingVehicle.reg_no || '',
        km: String(editingVehicle.km || ''),
        price: String(editingVehicle.price || ''),
        transmission: editingVehicle.transmission || 'Manual',
        body_type: editingVehicle.body_type || 'Hatchback',
        exterior_colour: editingVehicle.exterior_colour || '',
        engine_cc: String(editingVehicle.engine_cc || ''),
        seating_capacity: String(editingVehicle.seating_capacity || 5),
        previous_owners: String(editingVehicle.previous_owners || 1),
        emission_norm: editingVehicle.emission_norm || 'BS6',
        mileage: String(editingVehicle.mileage || ''),
        manufacturing_month: editingVehicle.manufacturing_month || '',
        airbags: String(editingVehicle.airbags || 2),
        warranty_expiry: editingVehicle.warranty_expiry || '',
        rto_code: editingVehicle.rto_code || '',
        registration_state: editingVehicle.registration_state || '',
        registration_expiry: editingVehicle.registration_expiry || '',
        chassis_number: editingVehicle.chassis_number || '',
        engine_number: editingVehicle.engine_number || '',
        compliance_details: editingVehicle.compliance_details || '',
        insurance_company: editingVehicle.insurance_company || '',
        insurance_policy_no: editingVehicle.insurance_policy_no || '',
        insurance_type: editingVehicle.insurance_type || 'Comprehensive',
        insurance_expiry: editingVehicle.insurance_expiry || '',
        pucc_number: editingVehicle.pucc_number || '',
        pucc_expiry: editingVehicle.pucc_expiry || '',
        condition_rating: editingVehicle.condition_rating || 'Good',
        condition_description: editingVehicle.condition_description || '',
        available_keys: String(editingVehicle.available_keys || 2),
        tyre_brand: editingVehicle.tyre_brand || 'MRF',
        tyre_fl: String(editingVehicle.tyre_fl ?? 80),
        tyre_fr: String(editingVehicle.tyre_fr ?? 80),
        tyre_rl: String(editingVehicle.tyre_rl ?? 80),
        tyre_rr: String(editingVehicle.tyre_rr ?? 80),
        tyre_spare: String(editingVehicle.tyre_spare ?? 80),
        purchase_date: editingVehicle.purchase_date || '',
        purchase_source: editingVehicle.purchase_source || 'Direct Seller',
        seller_name: editingVehicle.seller_name || '',
        seller_phone: editingVehicle.seller_phone || '',
        purchase_price: String(editingVehicle.purchase_price || ''),
        additional_expenses: String(editingVehicle.additional_expenses || 0),
        assigned_employee: editingVehicle.assigned_employee || '',
        status: editingVehicle.status || 'Available',
        hide_price: Boolean(editingVehicle.hide_price),
        hide_marketplace: Boolean(editingVehicle.hide_marketplace),
      })
    } else {
      setForm(DEFAULT_FORM)
      setFiles([])
      setPreviews([])
      setPrimaryIdx(0)
      setStep(1)
    }
    setError('')
  }, [editingVehicle, open])

  if (!open) return null

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }))

  function handleFileSelect(fileList: FileList | null) {
    const picked = Array.from(fileList || [])
    if (!picked.length) return
    const newFiles = [...files, ...picked]
    setFiles(newFiles)
    const newPreviews = picked.map((f) => URL.createObjectURL(f))
    setPreviews((prev) => [...prev, ...newPreviews])
  }

  function removePhoto(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx))
    setPreviews((prev) => prev.filter((_, i) => i !== idx))
    if (primaryIdx === idx) setPrimaryIdx(0)
    else if (primaryIdx > idx) setPrimaryIdx(primaryIdx - 1)
  }

  const resetForm = () => {
    setForm(DEFAULT_FORM)
    setFiles([])
    setPreviews([])
    setPrimaryIdx(0)
    setStep(1)
    setError('')
  }

  async function uploadPhotos(vehicleId: string) {
    if (!files.length || !isSupabaseConfigured) return ''
    let primaryUrl = ''
    const allUrls: string[] = []

    for (let i = 0; i < files.length; i++) {
      try {
        const blob = await compressImageToWebp(files[i])
        const path = `${vehicleId}/${Date.now()}-${i}.webp`
        const { error: upErr } = await supabase.storage
          .from('vehicle-images')
          .upload(path, blob, { contentType: 'image/webp', upsert: true })
        if (upErr) continue

        const { data } = await supabase.storage
          .from('vehicle-images')
          .createSignedUrl(path, 31536000)
        const url = data?.signedUrl || ''
        allUrls.push(url)

        const isPrimary = i === primaryIdx
        if (isPrimary) primaryUrl = url

        await supabase.from('vehicle_images').insert({
          vehicle_id: vehicleId,
          image_url: url,
          storage_path: path,
          is_primary: isPrimary,
          category: i === 0 ? 'front' : 'other',
        })
      } catch {
        // continue with other photos
      }
    }

    if (!primaryUrl && allUrls.length) primaryUrl = allUrls[0]
    if (allUrls.length) {
      await supabase
        .from('vehicles')
        .update({
          image_url: primaryUrl,
          primary_image_url: primaryUrl,
          photos: allUrls,
        })
        .eq('id', vehicleId)
    }
    return primaryUrl
  }

  async function handleSave(asDraft = false) {
    setError('')
    if (!form.make || !form.model || !form.year || !form.price) {
      setError('Please fill Make, Model, Year and Asking Price in Basics.')
      setStep(1)
      return
    }

    setSaving(true)
    try {
      const payload: any = {
        title: `${form.year} ${form.make} ${form.model}${form.variant ? ' ' + form.variant : ''}`,
        make: form.make,
        model: form.model,
        variant: form.variant,
        year: Number(form.year),
        fuel_type: form.fuel_type,
        reg_no: form.reg_no || null,
        km: Number(form.km || 0),
        price: Number(form.price || 0),
        transmission: form.transmission,
        body_type: form.body_type,
        exterior_colour: form.exterior_colour,
        engine_cc: form.engine_cc ? Number(form.engine_cc) : null,
        seating_capacity: form.seating_capacity ? Number(form.seating_capacity) : null,
        previous_owners: form.previous_owners ? Number(form.previous_owners) : 1,
        emission_norm: form.emission_norm,
        mileage: form.mileage ? Number(form.mileage) : null,
        manufacturing_month: form.manufacturing_month,
        airbags: form.airbags ? Number(form.airbags) : null,
        warranty_expiry: form.warranty_expiry || null,
        rto_code: form.rto_code,
        registration_state: form.registration_state,
        registration_expiry: form.registration_expiry || null,
        chassis_number: form.chassis_number,
        engine_number: form.engine_number,
        compliance_details: form.compliance_details,
        insurance_company: form.insurance_company,
        insurance_policy_no: form.insurance_policy_no,
        insurance_type: form.insurance_type,
        insurance_expiry: form.insurance_expiry || null,
        pucc_number: form.pucc_number,
        pucc_expiry: form.pucc_expiry || null,
        condition_rating: form.condition_rating,
        condition_description: form.condition_description,
        available_keys: form.available_keys ? Number(form.available_keys) : 2,
        tyre_brand: form.tyre_brand,
        tyre_fl: Number(form.tyre_fl || 0),
        tyre_fr: Number(form.tyre_fr || 0),
        tyre_rl: Number(form.tyre_rl || 0),
        tyre_rr: Number(form.tyre_rr || 0),
        tyre_spare: Number(form.tyre_spare || 0),
        purchase_date: form.purchase_date || null,
        purchase_source: form.purchase_source,
        seller_name: form.seller_name,
        seller_phone: form.seller_phone,
        purchase_price: Number(form.purchase_price || 0),
        additional_expenses: Number(form.additional_expenses || 0),
        assigned_employee: form.assigned_employee,
        status: asDraft ? 'Inactive' : form.status,
        hide_price: form.hide_price,
        hide_marketplace: form.hide_marketplace,
      }

      if (!isSupabaseConfigured) {
        onSaved()
        onClose()
        return
      }

      let vehicleId = editingVehicle?.id

      if (vehicleId) {
        const { error: err } = await supabase
          .from('vehicles')
          .update(payload)
          .eq('id', vehicleId)
        if (err) throw err
      } else {
        const { data, error: err } = await supabase
          .from('vehicles')
          .insert(payload)
          .select('id')
          .single()
        if (err) {
          if (err.code === '23505') {
            throw new Error('This registration number already exists in inventory.')
          }
          throw err
        }
        vehicleId = data.id
      }

      await uploadPhotos(vehicleId!)

      onSaved()
      onClose()
    } catch (e: any) {
      setError(e.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end md:items-center justify-center md:p-6">
      <div className="modal-panel glass-card w-full md:max-w-5xl h-[95dvh] md:h-auto md:max-h-[92vh] rounded-t-2xl md:rounded-2xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-white/10 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-white flex items-center gap-2">
              {editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-slate-300">CARS</span>
            </h3>
            <p className="text-xs text-slate-400">
              Fill in the details and upload vehicle photos.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
          {/* Steps */}
          <div className="md:w-48 border-b md:border-b-0 md:border-r border-white/10 p-2 md:p-3 flex md:flex-col gap-1 overflow-x-auto">
            {STEPS.map((s) => (
              <button
                key={s.id}
                onClick={() => setStep(s.id)}
                className={`text-left p-2 rounded-xl min-w-[110px] md:w-full shrink-0 transition-all ${
                  step === s.id
                    ? 'bg-gradient-to-r from-blue-600/25 via-purple-600/20 to-cyan-500/15 border border-blue-500/40 shadow-sm'
                    : 'hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold ${
                      step === s.id ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {s.id}
                  </span>
                  <span className="text-xs font-semibold text-white whitespace-nowrap">
                    {s.name}
                  </span>
                </div>
                <p className="hidden md:block text-[10px] text-slate-400 mt-0.5 pl-7">
                  {s.desc}
                </p>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 p-4 md:p-5 overflow-y-auto space-y-4 text-sm">
            {error && (
              <p className="text-xs text-red-400 bg-red-950/50 border border-red-500/30 p-2.5 rounded-lg">
                {error}
              </p>
            )}

            {step === 1 && (
              <>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Basic Info
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-400">Make *</label>
                    <input
                      value={form.make}
                      onChange={(e) => set('make', e.target.value)}
                      placeholder="e.g. Maruti"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Model *</label>
                    <input
                      value={form.model}
                      onChange={(e) => set('model', e.target.value)}
                      placeholder="e.g. Swift"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Variant</label>
                    <input
                      value={form.variant}
                      onChange={(e) => set('variant', e.target.value)}
                      placeholder="e.g. VXI"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Year *</label>
                    <input
                      type="number"
                      value={form.year}
                      onChange={(e) => set('year', e.target.value)}
                      placeholder="e.g. 2020"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Fuel Type</label>
                    <select
                      value={form.fuel_type}
                      onChange={(e) => set('fuel_type', e.target.value)}
                      className="input-field mt-1"
                    >
                      <option>Petrol</option>
                      <option>Diesel</option>
                      <option>CNG</option>
                      <option>Electric</option>
                      <option>Hybrid</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Reg. Number</label>
                    <input
                      value={form.reg_no}
                      onChange={(e) => set('reg_no', e.target.value.toUpperCase())}
                      placeholder="MH12AB1234"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Odometer (km)</label>
                    <input
                      type="number"
                      value={form.km}
                      onChange={(e) => set('km', e.target.value)}
                      placeholder="e.g. 45000"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Asking Price (₹) *</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => set('price', e.target.value)}
                      placeholder="e.g. 450000"
                      className="input-field mt-1"
                    />
                  </div>
                </div>

                {/* IMAGE UPLOAD BOX */}
                <div className="pt-2 border-t border-white/10 space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <ImageIcon size={14} className="text-blue-400" /> Vehicle Images (Upload multiple)
                  </label>

                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-blue-500/50 bg-black/30 rounded-xl p-5 cursor-pointer transition text-center">
                    <Upload size={22} className="text-blue-400 mb-1.5" />
                    <p className="text-xs font-semibold text-white">
                      Click to choose car photos
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Front, rear, side, interior, engine — auto compressed to WebP
                    </p>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => {
                        handleFileSelect(e.target.files)
                        e.target.value = ''
                      }}
                      className="hidden"
                    />
                  </label>

                  {previews.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {previews.map((src, i) => (
                        <div
                          key={i}
                          className={`relative rounded-xl overflow-hidden border-2 h-24 bg-black ${
                            primaryIdx === i ? 'border-blue-500' : 'border-white/10'
                          }`}
                        >
                          <img src={src} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setPrimaryIdx(i)}
                            title="Set as cover image"
                            className={`absolute bottom-1 left-1 text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 ${
                              primaryIdx === i
                                ? 'bg-blue-600 text-white'
                                : 'bg-black/75 text-slate-300'
                            }`}
                          >
                            <Star size={10} />
                            {primaryIdx === i ? 'Cover' : 'Set cover'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removePhoto(i)}
                            className="absolute top-1 right-1 bg-black/80 text-red-400 p-1 rounded-full"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">
                  Listing
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="flex items-start gap-2 bg-black/30 p-3 rounded-xl border border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.hide_price}
                      onChange={(e) => set('hide_price', e.target.checked)}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Hide price in public catalogue
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Customers see &quot;Price on request&quot;.
                      </p>
                    </div>
                  </label>
                  <label className="flex items-start gap-2 bg-black/30 p-3 rounded-xl border border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.hide_marketplace}
                      onChange={(e) => set('hide_marketplace', e.target.checked)}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Hide from public marketplace
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Keeps vehicle in internal inventory only.
                      </p>
                    </div>
                  </label>
                </div>
              </>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-400">Transmission</label>
                  <select value={form.transmission} onChange={(e) => set('transmission', e.target.value)} className="input-field mt-1">
                    <option>Manual</option><option>Automatic</option><option>AMT</option><option>CVT</option><option>DCT</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Body Type</label>
                  <select value={form.body_type} onChange={(e) => set('body_type', e.target.value)} className="input-field mt-1">
                    <option>Hatchback</option><option>Sedan</option><option>SUV</option><option>MUV</option><option>Coupe</option><option>Convertible</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Exterior Colour</label>
                  <input value={form.exterior_colour} onChange={(e) => set('exterior_colour', e.target.value)} className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Engine Capacity (CC)</label>
                  <input type="number" value={form.engine_cc} onChange={(e) => set('engine_cc', e.target.value)} className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Seating Capacity</label>
                  <input type="number" value={form.seating_capacity} onChange={(e) => set('seating_capacity', e.target.value)} className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Previous Owners</label>
                  <input type="number" value={form.previous_owners} onChange={(e) => set('previous_owners', e.target.value)} className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Emission Norm</label>
                  <select value={form.emission_norm} onChange={(e) => set('emission_norm', e.target.value)} className="input-field mt-1">
                    <option>BS6</option><option>BS4</option><option>BS3</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Mileage (km/l)</label>
                  <input type="number" value={form.mileage} onChange={(e) => set('mileage', e.target.value)} className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Manufacturing Month</label>
                  <input value={form.manufacturing_month} onChange={(e) => set('manufacturing_month', e.target.value)} placeholder="e.g. 05/2020" className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Airbags</label>
                  <input type="number" value={form.airbags} onChange={(e) => set('airbags', e.target.value)} className="input-field mt-1" />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Warranty Expiry</label>
                  <input type="date" value={form.warranty_expiry} onChange={(e) => set('warranty_expiry', e.target.value)} className="input-field mt-1" />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div><label className="text-xs text-slate-400">RTO Code</label><input value={form.rto_code} onChange={(e) => set('rto_code', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Registration State</label><input value={form.registration_state} onChange={(e) => set('registration_state', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Registration Expiry</label><input type="date" value={form.registration_expiry} onChange={(e) => set('registration_expiry', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Chassis Number</label><input value={form.chassis_number} onChange={(e) => set('chassis_number', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Engine Number</label><input value={form.engine_number} onChange={(e) => set('engine_number', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Compliance Details</label><input value={form.compliance_details} onChange={(e) => set('compliance_details', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Insurance Company</label><input value={form.insurance_company} onChange={(e) => set('insurance_company', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Insurance Policy No</label><input value={form.insurance_policy_no} onChange={(e) => set('insurance_policy_no', e.target.value)} className="input-field mt-1" /></div>
                <div>
                  <label className="text-xs text-slate-400">Insurance Type</label>
                  <select value={form.insurance_type} onChange={(e) => set('insurance_type', e.target.value)} className="input-field mt-1">
                    <option>Comprehensive</option><option>Third Party</option><option>Zero Depreciation</option>
                  </select>
                </div>
                <div><label className="text-xs text-slate-400">Insurance Expiry</label><input type="date" value={form.insurance_expiry} onChange={(e) => set('insurance_expiry', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">PUCC Number</label><input value={form.pucc_number} onChange={(e) => set('pucc_number', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">PUCC Expiry</label><input type="date" value={form.pucc_expiry} onChange={(e) => set('pucc_expiry', e.target.value)} className="input-field mt-1" /></div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-400">Overall Condition</label>
                    <select value={form.condition_rating} onChange={(e) => set('condition_rating', e.target.value)} className="input-field mt-1">
                      <option>Excellent</option><option>Good</option><option>Fair</option><option>Poor</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Available Keys</label>
                    <input type="number" value={form.available_keys} onChange={(e) => set('available_keys', e.target.value)} className="input-field mt-1" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Tyre Brand</label>
                    <input value={form.tyre_brand} onChange={(e) => set('tyre_brand', e.target.value)} className="input-field mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {[
                    ['tyre_fl', 'FL Tyre %'],
                    ['tyre_fr', 'FR Tyre %'],
                    ['tyre_rl', 'RL Tyre %'],
                    ['tyre_rr', 'RR Tyre %'],
                    ['tyre_spare', 'Spare Tyre %'],
                  ].map(([k, label]) => (
                    <div key={k}>
                      <label className="text-[11px] text-slate-400">{label}</label>
                      <input
                        type="number"
                        value={(form as any)[k]}
                        onChange={(e) => set(k, e.target.value)}
                        className="input-field mt-1"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-xs text-slate-400">Condition Description / Remarks</label>
                  <textarea rows={3} value={form.condition_description} onChange={(e) => set('condition_description', e.target.value)} className="input-field mt-1" />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div><label className="text-xs text-slate-400">Purchase Date</label><input type="date" value={form.purchase_date} onChange={(e) => set('purchase_date', e.target.value)} className="input-field mt-1" /></div>
                <div>
                  <label className="text-xs text-slate-400">Purchase Source</label>
                  <select value={form.purchase_source} onChange={(e) => set('purchase_source', e.target.value)} className="input-field mt-1">
                    <option>Direct Seller</option><option>Dealer</option><option>Auction</option><option>Customer</option><option>Exchange</option>
                  </select>
                </div>
                <div><label className="text-xs text-slate-400">Seller Name</label><input value={form.seller_name} onChange={(e) => set('seller_name', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Seller Phone</label><input value={form.seller_phone} onChange={(e) => set('seller_phone', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Purchase Price (₹)</label><input type="number" value={form.purchase_price} onChange={(e) => set('purchase_price', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Additional Expenses (₹)</label><input type="number" value={form.additional_expenses} onChange={(e) => set('additional_expenses', e.target.value)} className="input-field mt-1" /></div>
                <div><label className="text-xs text-slate-400">Assigned Employee</label><input value={form.assigned_employee} onChange={(e) => set('assigned_employee', e.target.value)} className="input-field mt-1" /></div>
                <div>
                  <label className="text-xs text-slate-400">Vehicle Status</label>
                  <select value={form.status} onChange={(e) => set('status', e.target.value)} className="input-field mt-1">
                    <option>Available</option><option>Reserved</option><option>Sold</option><option>Under Inspection</option><option>Inactive</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-3 md:p-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#101828]/95">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="text-xs text-slate-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 min-h-[44px]">Cancel</button>
            <button onClick={resetForm} className="text-xs text-slate-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 min-h-[44px] flex items-center gap-1">
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <div className="flex flex-wrap gap-2 ml-auto">
            <button onClick={() => handleSave(true)} disabled={saving} className="text-xs bg-white/5 border border-white/10 px-3 py-2 rounded-lg text-slate-300 min-h-[44px]">
              Save as Draft
            </button>
            {step > 1 && (
              <button onClick={() => setStep(step - 1)} className="text-xs bg-white/10 px-3 py-2 rounded-lg text-white min-h-[44px]">
                Previous
              </button>
            )}
            {step < 5 && (
              <button onClick={() => setStep(step + 1)} className="text-xs bg-white/10 px-4 py-2 rounded-lg text-white min-h-[44px]">
                Next →
              </button>
            )}
            <button onClick={() => handleSave(false)} disabled={saving} className="rgb-gradient-btn text-xs font-semibold text-white px-4 py-2 rounded-lg min-h-[44px] flex items-center gap-1.5">
              {saving ? 'Saving...' : editingVehicle ? 'Update Vehicle' : <><Check size={14} /> Add to Inventory</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}