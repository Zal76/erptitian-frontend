<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/core/axios'
import { toast } from '@/core/toast'
import Card from '@/components/ui/Card.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Label from '@/components/ui/Label.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { Pencil, Trash2 } from 'lucide-vue-next'

const users = ref([])
const roles = ref([])
const open = ref(false)
const editing = ref(null)
const form = reactive({ name: '', email: '', password: '', role_id: null })

async function load() {
  users.value = (await api.get('/users')).data.data.data
}
async function loadRoles() {
  roles.value = (await api.get('/roles')).data.data
}
function openNew() {
  editing.value = null
  Object.assign(form, { name: '', email: '', password: '', role_id: roles.value[0]?.id ?? null })
  open.value = true
}
function openEdit(u) {
  editing.value = u
  Object.assign(form, { name: u.name, email: u.email, password: '', role_id: u.role?.id ?? null })
  open.value = true
}
async function save() {
  try {
    const payload = { ...form }
    if (editing.value && !payload.password) delete payload.password
    if (editing.value) await api.put(`/users/${editing.value.id}`, payload)
    else await api.post('/users', payload)
    toast('User tersimpan', 'success')
    open.value = false
    await load()
  } catch (e) {
    toast(e.response?.data?.message || Object.values(e.response?.data?.errors || {})[0]?.[0] || 'Gagal', 'error')
  }
}
async function remove(u) {
  if (!confirm(`Hapus user "${u.name}"?`)) return
  try {
    await api.delete(`/users/${u.id}`)
    await load()
  } catch (e) {
    toast(e.response?.data?.message || 'Gagal hapus', 'error')
  }
}
onMounted(async () => {
  await Promise.all([load(), loadRoles()])
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Users</h1>
        <p class="text-muted-foreground">Akun & hak akses.</p>
      </div>
      <Button @click="openNew">User Baru</Button>
    </div>

    <Card>
      <table class="w-full text-sm">
        <thead class="border-b border-border text-left text-muted-foreground">
          <tr>
            <th class="px-4 py-3 font-medium">Nama</th>
            <th class="px-4 py-3 font-medium">Email</th>
            <th class="px-4 py-3 font-medium">Role</th>
            <th class="px-4 py-3 text-right font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id" class="border-b border-border/50 last:border-0">
            <td class="px-4 py-3 font-medium">{{ u.name }}</td>
            <td class="px-4 py-3 text-muted-foreground">{{ u.email }}</td>
            <td class="px-4 py-3">{{ u.role?.name || '—' }}</td>
            <td class="px-4 py-3">
              <div class="flex justify-end gap-1">
                <Button variant="ghost" size="icon" @click="openEdit(u)"><Pencil class="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" @click="remove(u)"><Trash2 class="h-4 w-4 text-destructive" /></Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </Card>

    <Dialog v-model:open="open" :title="editing ? 'Edit User' : 'User Baru'">
      <form class="space-y-4" @submit.prevent="save">
        <div class="space-y-1.5"><Label>Nama</Label><Input v-model="form.name" /></div>
        <div class="space-y-1.5"><Label>Email</Label><Input v-model="form.email" type="email" /></div>
        <div class="space-y-1.5">
          <Label>Password {{ editing ? '(kosongkan jika tidak diubah)' : '' }}</Label>
          <Input v-model="form.password" type="password" />
        </div>
        <div class="space-y-1.5">
          <Label>Role</Label>
          <select v-model="form.role_id" class="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm">
            <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" @click="open = false">Batal</Button>
          <Button type="submit">Simpan</Button>
        </div>
      </form>
    </Dialog>
  </div>
</template>
