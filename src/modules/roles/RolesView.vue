<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/core/axios'
import { toast } from '@/core/toast'
import Card from '@/components/ui/Card.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Label from '@/components/ui/Label.vue'
import Badge from '@/components/ui/Badge.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { Pencil, Trash2, ShieldCheck } from 'lucide-vue-next'

const roles = ref([])
const catalog = ref({}) // {module: [{name, label}, ...]}
const open = ref(false)
const editing = ref(null)
const form = reactive({ name: '', privileges: [] })

async function load() {
  roles.value = (await api.get('/roles')).data.data
}
async function loadCatalog() {
  catalog.value = (await api.get('/privileges')).data.data
}
function openNew() {
  editing.value = null
  Object.assign(form, { name: '', privileges: [] })
  open.value = true
}
function openEdit(r) {
  editing.value = r
  Object.assign(form, { name: r.name, privileges: [...r.privileges] })
  open.value = true
}
function toggleGroup(list) {
  const names = list.map((p) => p.name)
  const has = names.every((n) => form.privileges.includes(n))
  if (has) form.privileges = form.privileges.filter((n) => !names.includes(n))
  else form.privileges = [...new Set([...form.privileges, ...names])]
}
async function save() {
  try {
    if (editing.value) await api.put(`/roles/${editing.value.id}`, form)
    else await api.post('/roles', form)
    toast('Role tersimpan', 'success')
    open.value = false
    await load()
  } catch (e) {
    toast(e.response?.data?.message || 'Gagal', 'error')
  }
}
async function remove(r) {
  if (!confirm(`Hapus role "${r.name}"?`)) return
  try {
    await api.delete(`/roles/${r.id}`)
    await load()
  } catch (e) {
    toast(e.response?.data?.message || 'Gagal hapus', 'error')
  }
}
onMounted(async () => {
  await Promise.all([load(), loadCatalog()])
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Roles</h1>
        <p class="text-muted-foreground">Peran & hak akses (privilege).</p>
      </div>
      <Button @click="openNew">Role Baru</Button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card v-for="r in roles" :key="r.id" class="p-4">
        <div class="mb-3 flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ShieldCheck class="h-5 w-5" />
            </div>
            <div>
              <p class="font-medium">{{ r.name }}</p>
              <p class="text-xs text-muted-foreground">{{ r.users_count }} user</p>
            </div>
          </div>
          <div class="flex gap-1">
            <Button variant="ghost" size="icon" @click="openEdit(r)"><Pencil class="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" @click="remove(r)"><Trash2 class="h-4 w-4 text-destructive" /></Button>
          </div>
        </div>
        <Badge>{{ r.privileges.length }} privilege</Badge>
      </Card>
    </div>

    <Dialog v-model:open="open" :title="editing ? 'Edit Role' : 'Role Baru'">
      <form class="space-y-4" @submit.prevent="save">
        <div class="space-y-1.5"><Label>Nama</Label><Input v-model="form.name" /></div>
        <div class="space-y-2">
          <Label>Hak Akses</Label>
          <div class="max-h-72 space-y-3 overflow-y-auto rounded-lg border border-border p-3">
            <div v-for="(list, mod) in catalog" :key="mod">
              <button type="button" class="mb-1 text-xs font-semibold uppercase tracking-wide text-primary" @click="toggleGroup(list)">
                {{ mod }}
              </button>
              <div class="grid grid-cols-2 gap-1">
                <label v-for="p in list" :key="p.name" class="flex items-center gap-2 text-sm">
                  <input v-model="form.privileges" type="checkbox" :value="p.name" />
                  <span class="truncate">{{ p.label }}</span>
                </label>
              </div>
            </div>
          </div>
          <p class="text-xs text-muted-foreground">{{ form.privileges.length }} dipilih. Klik judul modul untuk pilih semua.</p>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" @click="open = false">Batal</Button>
          <Button type="submit">Simpan</Button>
        </div>
      </form>
    </Dialog>
  </div>
</template>
