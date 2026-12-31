import { useState, useEffect } from 'react'

const awal = [
  { id: 1, nama: 'Kalkulator ilmiah', harga: 85000, stok: 2, penjual: 'Rani' },
  { id: 2, nama: 'Buku Basis Data', harga: 45000, stok: 1, penjual: 'Dimas' },
  { id: 3, nama: 'Jas lab ukuran L', harga: 60000, stok: 3, penjual: 'Sari' },
]
const kosong = { nama: '', harga: '', stok: '', penjual: '' }
const rupiah = (n) => 'Rp' + n.toLocaleString('id-ID')
// ambil data tersimpan, kalau belum ada pakai data awal
const muat = (kunci, cadangan) => JSON.parse(localStorage.getItem(kunci)) ?? cadangan

export default function App() {
  const [barang, setBarang] = useState(() => muat('barang', awal))
  const [riwayat, setRiwayat] = useState(() => muat('riwayat', []))
  const [form, setForm] = useState(kosong)
  const [editId, setEditId] = useState(null)
  const [cari, setCari] = useState('')

  // simpan otomatis setiap data berubah
  useEffect(() => localStorage.setItem('barang', JSON.stringify(barang)), [barang])
  useEffect(() => localStorage.setItem('riwayat', JSON.stringify(riwayat)), [riwayat])

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const batal = () => { setForm(kosong); setEditId(null) }

  // CREATE dan UPDATE
  function simpan(e) {
    e.preventDefault()
    const data = { ...form, harga: Number(form.harga), stok: Number(form.stok) }
    if (editId === null) setBarang([...barang, { ...data, id: Date.now() }])
    else setBarang(barang.map((b) => (b.id === editId ? { ...data, id: editId } : b)))
    batal()
  }
  function edit(b) { setForm(b); setEditId(b.id); window.scrollTo(0, 0) }
  // DELETE
  function hapus(id) {
    if (!confirm('Hapus barang ini?')) return
    setBarang(barang.filter((b) => b.id !== id))
    if (id === editId) batal()
  }
  // beli: stok berkurang 1 dan dicatat
  function beli(item) {
    setBarang(barang.map((b) => (b.id === item.id ? { ...b, stok: b.stok - 1 } : b)))
    setRiwayat([{ id: Date.now(), nama: item.nama, harga: item.harga }, ...riwayat])
  }

  // READ + pencarian
  const tampil = barang.filter((b) => b.nama.toLowerCase().includes(cari.toLowerCase()))
  const total = riwayat.reduce((jml, r) => jml + r.harga, 0)

  return (
    <>
      <header><h1>Lapak Kampus</h1><p>Jual beli barang kuliah bekas antarmahasiswa.</p></header>
      <main>
        <aside>
          <form onSubmit={simpan}>
            <h2>{editId === null ? 'Jual barang' : 'Ubah barang'}</h2>
            <label>Nama barang<input name="nama" value={form.nama} onChange={ubah} required /></label>
            <label>Harga (Rp)<input name="harga" type="number" min="1" value={form.harga} onChange={ubah} required /></label>
            <label>Stok<input name="stok" type="number" min="0" value={form.stok} onChange={ubah} required /></label>
            <label>Nama penjual<input name="penjual" value={form.penjual} onChange={ubah} required /></label>
            <button>{editId === null ? 'Pasang barang' : 'Simpan perubahan'}</button>
            {editId !== null && <button type="button" className="polos" onClick={batal}>Batal</button>}
          </form>
        </aside>
        <section>
          <input className="cari" aria-label="Cari barang" placeholder="Cari barang" value={cari} onChange={(e) => setCari(e.target.value)} />
          {tampil.length === 0 && <p>Barang tidak ditemukan.</p>}
          <ul className="daftar">
            {tampil.map((b) => (
              <li key={b.id}>
                <div><h3>{b.nama}</h3><small>Dijual {b.penjual}, stok {b.stok}</small></div>
                <strong>{rupiah(b.harga)}</strong>
                <div className="aksi">
                  <button onClick={() => beli(b)} disabled={b.stok === 0}>{b.stok ? 'Beli' : 'Habis'}</button>
                  <button className="polos" onClick={() => edit(b)}>Ubah</button>
                  <button className="polos" onClick={() => hapus(b.id)}>Hapus</button>
                </div>
              </li>
            ))}
          </ul>
          <h2>Riwayat pembelian</h2>
          {riwayat.length === 0 ? <p>Belum ada pembelian.</p> : (
            <table><tbody>
              {riwayat.map((r) => <tr key={r.id}><td>{r.nama}</td><td>{rupiah(r.harga)}</td></tr>)}
              <tr><th>Total</th><th>{rupiah(total)}</th></tr>
            </tbody></table>
          )}
        </section>
      </main>
    </>
  )
}
