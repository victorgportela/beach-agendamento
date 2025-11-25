<template>
  <div class="agendamento-page">
    <header>
      <nav>
        <div class="logo">🏖️ BEACH TIME</div>
        <div class="nav-actions">
          <button class="btn-voltar" @click="$router.push('/home')">← Voltar</button>
          <span class="user-name">👤 {{ currentUser?.name }}</span>
          <button class="btn-logout" @click="handleLogout">Deslogar</button>
        </div>
      </nav>
    </header>

    <div class="agendamento-container">
      <h1 class="page-title">📅 Agendamento de Quadras</h1>
      
      <!-- Seleção de Quadras -->
      <section class="quadras-section">
        <h2>Selecione as Quadras</h2>
        <div class="quadras-grid">
          <div 
            v-for="quadra in quadras" 
            :key="quadra.id"
            class="quadra-card"
            :class="{ selected: selectedQuadras.includes(quadra.id) }"
            @click="toggleQuadra(quadra.id)"
          >
            <div class="quadra-checkbox">
              <input 
                type="checkbox" 
                :checked="selectedQuadras.includes(quadra.id)"
                @change="toggleQuadra(quadra.id)"
              >
            </div>
            <h3>{{ quadra.nome }}</h3>
            <p>Clique para selecionar</p>
          </div>
        </div>
      </section>

      <!-- Calendário Semanal -->
      <section class="calendario-section">
        <h2>Selecione Data e Horário</h2>
        
        <div class="week-navigation">
          <button @click="previousWeek" class="btn-nav">← Semana Anterior</button>
          <span class="week-display">{{ formatWeekRange() }}</span>
          <button @click="nextWeek" class="btn-nav">Próxima Semana →</button>
        </div>

        <div class="calendario-grid">
          <div class="day-header">Horário</div>
          <div 
            v-for="day in weekDays" 
            :key="day.date"
            class="day-header"
          >
            <div class="day-name">{{ day.dayName }}</div>
            <div class="day-date">{{ day.dateStr }}</div>
          </div>

          <!-- Horários -->
          <template v-for="hora in horarios" :key="hora">
            <div class="time-slot">{{ formatHour(hora) }}</div>
            <div 
              v-for="day in weekDays" 
              :key="`${day.date}-${hora}`"
              class="slot-cell"
              :class="getSlotClass(day.date, hora)"
              @click="selectSlot(day.date, hora)"
            >
              <div class="slot-content">
                <div class="slot-price">R$ {{ getPrice(hora).toFixed(2) }}</div>
                <div class="slot-status">{{ getSlotStatus(day.date, hora) }}</div>
              </div>
            </div>
          </template>
        </div>
      </section>

      <!-- Resumo do Agendamento -->
      <section v-if="selectedSlot" class="resumo-section">
        <h2>Resumo do Agendamento</h2>
        <div class="resumo-card">
          <div class="resumo-item">
            <strong>Data:</strong> {{ formatDate(selectedSlot.date) }}
          </div>
          <div class="resumo-item">
            <strong>Horário:</strong> {{ formatHour(selectedSlot.hora) }}
          </div>
          <div class="resumo-item">
            <strong>Quadras:</strong> {{ getSelectedQuadrasNames() }}
          </div>
          <div class="resumo-item">
            <strong>Preço por quadra:</strong> R$ {{ getPrice(selectedSlot.hora).toFixed(2) }}
          </div>
          <div class="resumo-item total">
            <strong>Total:</strong> R$ {{ calculateTotal().toFixed(2) }}
          </div>
          
          <div class="observacoes">
            <label>Observações (opcional):</label>
            <textarea 
              v-model="observacoes" 
              placeholder="Digite suas observações aqui..."
              rows="3"
            ></textarea>
          </div>

          <button 
            class="btn-confirmar" 
            @click="confirmarAgendamento"
            :disabled="isLoading || selectedQuadras.length === 0"
          >
            {{ isLoading ? 'Processando...' : 'Confirmar Agendamento' }}
          </button>
        </div>
      </section>

      <!-- Meus Agendamentos -->
      <section class="meus-agendamentos-section">
        <h2>Meus Agendamentos</h2>
        <div v-if="loadingAgendamentos" class="loading">Carregando...</div>
        <div v-else-if="agendamentos.length === 0" class="no-agendamentos">
          <p>Você ainda não possui agendamentos.</p>
        </div>
        <div v-else class="agendamentos-list">
          <div 
            v-for="agendamento in agendamentos" 
            :key="agendamento.id"
            class="agendamento-card"
            :class="{ cancelado: agendamento.status === 'cancelado' }"
          >
            <div class="agendamento-info">
              <div class="agendamento-date">{{ formatDate(agendamento.data) }} - {{ formatHour(agendamento.hora) }}</div>
              <div class="agendamento-quadras">{{ agendamento.quadraNomes.join(', ') }}</div>
              <div class="agendamento-price">R$ {{ agendamento.precoTotal.toFixed(2) }}</div>
              <div class="agendamento-status">Status: {{ agendamento.status }}</div>
            </div>
            <div class="agendamento-actions">
              <button 
                v-if="agendamento.status === 'confirmado'"
                @click="cancelarAgendamento(agendamento.id)"
                class="btn-cancelar"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Modal de Sucesso/Erro -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h3>{{ modalTitle }}</h3>
        <p>{{ modalMessage }}</p>
        <button @click="closeModal" class="btn-modal">OK</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AgendamentoView',
  data() {
    return {
      currentUser: null,
      quadras: [],
      selectedQuadras: [],
      currentWeekStart: new Date(),
      horarios: [],
      horariosConfig: null,
      disponibilidade: {},
      selectedSlot: null,
      observacoes: '',
      agendamentos: [],
      loadingAgendamentos: false,
      isLoading: false,
      showModal: false,
      modalTitle: '',
      modalMessage: ''
    }
  },

  computed: {
    weekDays() {
      const days = []
      const start = new Date(this.currentWeekStart)
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(start)
        date.setDate(start.getDate() + i)
        
        days.push({
          date: date.toISOString().split('T')[0],
          dayName: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
          dateStr: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
        })
      }
      
      return days
    }
  },

  async mounted() {
    await this.verifyAuth()
    await this.loadQuadras()
    await this.loadHorariosConfig()
    await this.loadAgendamentos()
    this.setCurrentWeek()
    // Carregar disponibilidade inicial se houver quadras selecionadas
    if (this.selectedQuadras.length > 0) {
      await this.loadDisponibilidade()
    }
  },

  watch: {
    weekDays: {
      handler() {
        this.loadDisponibilidade()
      },
      deep: true
    },
    selectedQuadras() {
      this.loadDisponibilidade()
    }
  },

  methods: {
    async verifyAuth() {
      const token = localStorage.getItem('token')
      if (!token) {
        this.$router.push('/auth')
        return
      }

      try {
        const response = await fetch('http://localhost:3001/api/auth/verify', {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (!response.ok) throw new Error('Token inválido')
        
        const data = await response.json()
        this.currentUser = data.user
      } catch {
        localStorage.removeItem('token')
        this.$router.push('/auth')
      }
    },

    async loadQuadras() {
      try {
        const response = await fetch('http://localhost:3001/api/quadras')
        this.quadras = await response.json()
      } catch (error) {
        console.error('Erro ao carregar quadras:', error)
      }
    },

    async loadHorariosConfig() {
      try {
        const response = await fetch('http://localhost:3001/api/horarios-config')
        this.horariosConfig = await response.json()
        
        this.horarios = []
        for (let i = this.horariosConfig.inicio; i < this.horariosConfig.fim; i++) {
          this.horarios.push(i)
        }
      } catch (error) {
        console.error('Erro ao carregar configuração de horários:', error)
      }
    },

    async loadDisponibilidade() {
      if (this.selectedQuadras.length === 0) {
        this.disponibilidade = {}
        return
      }

      try {
        const quadraIds = this.selectedQuadras.join(',')
        console.log('DEBUG - Carregando disponibilidade para quadras:', quadraIds)
        console.log('DEBUG - Datas da semana:', this.weekDays.map(d => d.date))
        
        const promises = this.weekDays.map(day => 
          fetch(`http://localhost:3001/api/disponibilidade?data=${day.date}&quadraIds=${quadraIds}`)
            .then(res => res.json())
            .then(data => {
              console.log(`DEBUG - Resposta API para ${day.date}:`, data)
              return { date: day.date, data }
            })
        )

        const results = await Promise.all(promises)
        
        this.disponibilidade = {}
        results.forEach(result => {
          this.disponibilidade[result.date] = result.data
        })
        
        
      } catch (error) {
        console.error('Erro ao carregar disponibilidade:', error)
      }
    },

    async loadAgendamentos() {
      this.loadingAgendamentos = true
      const token = localStorage.getItem('token')

      try {
        const response = await fetch('http://localhost:3001/api/agendamentos', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        
        this.agendamentos = await response.json()
      } catch (error) {
        console.error('Erro ao carregar agendamentos:', error)
      } finally {
        this.loadingAgendamentos = false
      }
    },

    async toggleQuadra(quadraId) {
      const index = this.selectedQuadras.indexOf(quadraId)
      if (index > -1) {
        this.selectedQuadras.splice(index, 1)
      } else {
        this.selectedQuadras.push(quadraId)
      }
      
      console.log('Quadras selecionadas após toggle:', this.selectedQuadras)
      
      // Forçar carregamento imediato da disponibilidade
      await this.loadDisponibilidade()
    },

    setCurrentWeek() {
      const today = new Date()
      const dayOfWeek = today.getDay()
      const diff = today.getDate() - dayOfWeek
      this.currentWeekStart = new Date(today.setDate(diff))
    },

    previousWeek() {
      const newStart = new Date(this.currentWeekStart)
      newStart.setDate(newStart.getDate() - 7)
      this.currentWeekStart = newStart
    },

    nextWeek() {
      const newStart = new Date(this.currentWeekStart)
      newStart.setDate(newStart.getDate() + 7)
      this.currentWeekStart = newStart
    },

    formatWeekRange() {
      const start = new Date(this.currentWeekStart)
      const end = new Date(start)
      end.setDate(start.getDate() + 6)
      
      return `${start.toLocaleDateString('pt-BR')} - ${end.toLocaleDateString('pt-BR')}`
    },

    formatHour(hora) {
      return `${hora.toString().padStart(2, '0')}:00`
    },

    formatDate(dateStr) {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('pt-BR')
    },

    getPrice(hora) {
      if (!this.horariosConfig) return 0
      return hora >= 16 && hora < 18 ? 40.00 : 50.00
    },

    getSlotClass(date, hora) {
      if (this.selectedQuadras.length === 0) return 'disabled'
      
      const isAvailable = this.isSlotAvailable(date, hora)
      const isSelected = this.selectedSlot && 
        this.selectedSlot.date === date && 
        this.selectedSlot.hora === hora

      return {
        available: isAvailable,
        unavailable: !isAvailable,
        selected: isSelected,
        disabled: this.selectedQuadras.length === 0
      }
    },

    getSlotStatus(date, hora) {
      if (this.selectedQuadras.length === 0) return 'Selecione quadras'
      
      // Teste direto - forçar disponível para debug
      console.log(`DEBUG COMPLETO:`)
      console.log(`- Data: ${date}`)
      console.log(`- Hora: ${hora}`)
      console.log(`- Quadras selecionadas:`, this.selectedQuadras)
      console.log(`- Disponibilidade objeto:`, this.disponibilidade)
      console.log(`- Disponibilidade para data:`, this.disponibilidade[date])
      
      const available = this.isSlotAvailable(date, hora)
      console.log(`- Resultado final: ${available}`)
      
      return available ? 'Disponível' : 'Ocupado'
    },

    isSlotAvailable(date, hora) {
      if (this.selectedQuadras.length === 0) return false
      if (!this.disponibilidade[date]) return false
      
      const horaString = `${hora.toString().padStart(2, '0')}:00`
      
      return this.selectedQuadras.every(quadraId => {
        // Garantir que quadraId seja tratado como string para acessar o objeto
        const quadraKey = String(quadraId)
        const quadraDisp = this.disponibilidade[date] && this.disponibilidade[date][quadraKey]
        const slotInfo = quadraDisp && quadraDisp[horaString]
        console.log(`DEBUG - Quadra ${quadraId} (key: ${quadraKey}), Data ${date}, Hora ${horaString}:`)
        console.log(`  - quadraDisp:`, quadraDisp)
        console.log(`  - slotInfo:`, slotInfo)
        console.log(`  - disponivel:`, slotInfo?.disponivel)
        return slotInfo && slotInfo.disponivel === true
      })
    },

    selectSlot(date, hora) {
      if (this.selectedQuadras.length === 0 || !this.isSlotAvailable(date, hora)) return
      
      this.selectedSlot = { date, hora }
    },

    getSelectedQuadrasNames() {
      return this.selectedQuadras
        .map(id => this.quadras.find(q => q.id === id)?.nome)
        .join(', ')
    },

    calculateTotal() {
      if (!this.selectedSlot) return 0
      return this.getPrice(this.selectedSlot.hora) * this.selectedQuadras.length
    },

    async confirmarAgendamento() {
      if (!this.selectedSlot || this.selectedQuadras.length === 0) return

      this.isLoading = true
      const token = localStorage.getItem('token')

      try {
        const response = await fetch('http://localhost:3001/api/agendamentos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            quadraIds: this.selectedQuadras,
            data: this.selectedSlot.date,
            hora: this.selectedSlot.hora,
            observacoes: this.observacoes
          })
        })

        const data = await response.json()

        if (response.ok) {
          this.showSuccessModal('Agendamento confirmado!', 'Seu agendamento foi realizado com sucesso.')
          this.selectedSlot = null
          this.selectedQuadras = []
          this.observacoes = ''
          await this.loadAgendamentos()
          await this.loadDisponibilidade()
        } else {
          this.showErrorModal('Erro no agendamento', data.message)
        }
      } catch (error) {
        this.showErrorModal('Erro no agendamento', 'Erro ao processar agendamento')
      } finally {
        this.isLoading = false
      }
    },

    async cancelarAgendamento(agendamentoId) {
      if (!confirm('Tem certeza que deseja cancelar este agendamento?')) return

      const token = localStorage.getItem('token')

      try {
        const response = await fetch(`http://localhost:3001/api/agendamentos/${agendamentoId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.ok) {
          this.showSuccessModal('Agendamento cancelado', 'Seu agendamento foi cancelado com sucesso.')
          await this.loadAgendamentos()
          await this.loadDisponibilidade()
        } else {
          const data = await response.json()
          this.showErrorModal('Erro ao cancelar', data.message)
        }
      } catch (error) {
        this.showErrorModal('Erro ao cancelar', 'Erro ao cancelar agendamento')
      }
    },

    showSuccessModal(title, message) {
      this.modalTitle = title
      this.modalMessage = message
      this.showModal = true
    },

    showErrorModal(title, message) {
      this.modalTitle = title
      this.modalMessage = message
      this.showModal = true
    },

    closeModal() {
      this.showModal = false
    },

    handleLogout() {
      if (confirm('Deseja realmente deslogar?')) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        this.$router.push('/auth')
      }
    }
  }
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.agendamento-page {
  min-height: 100vh;
  background: #f5f5f5;
}

header {
  background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%);
  color: white;
  padding: 1.5rem 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

nav {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.8rem;
  font-weight: bold;
  background: linear-gradient(135deg, #ff9933 0%, #ffb366 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.btn-voltar {
  background: transparent;
  color: #ff9933;
  border: 1px solid #ff9933;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-voltar:hover {
  background: #ff9933;
  color: white;
}

.user-name {
  color: #ff9933;
  font-weight: 600;
}

.btn-logout {
  background: transparent;
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-logout:hover {
  background: #ff6b6b;
  color: white;
}

.agendamento-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.page-title {
  text-align: center;
  color: #1a1a1a;
  margin-bottom: 3rem;
  font-size: 2.5rem;
}

section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
}

section h2 {
  color: #1a1a1a;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.quadras-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.quadra-card {
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.quadra-card:hover {
  border-color: #ff9933;
}

.quadra-card.selected {
  border-color: #ff9933;
  background: #fff3e0;
}

.quadra-checkbox {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
}

.week-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.btn-nav {
  background: #ff9933;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-nav:hover {
  background: #e88820;
}

.week-display {
  font-weight: 600;
  font-size: 1.1rem;
}

.calendario-grid {
  display: grid;
  grid-template-columns: 100px repeat(7, 1fr);
  gap: 1px;
  background: #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.day-header {
  background: #1a1a1a;
  color: white;
  padding: 1rem;
  text-align: center;
  font-weight: 600;
}

.time-slot {
  background: #f8f8f8;
  padding: 1rem;
  text-align: center;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.slot-cell {
  background: white;
  padding: 0.5rem;
  cursor: pointer;
  transition: all 0.3s;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.slot-cell.available {
  background: #e8f5e8;
  border-left: 4px solid #4caf50;
}

.slot-cell.unavailable {
  background: #ffebee;
  border-left: 4px solid #f44336;
  cursor: not-allowed;
}

.slot-cell.selected {
  background: #fff3e0;
  border-left: 4px solid #ff9933;
}

.slot-cell.disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.slot-content {
  text-align: center;
}

.slot-price {
  font-weight: 600;
  color: #1a1a1a;
  font-size: 0.9rem;
}

.slot-status {
  font-size: 0.8rem;
  color: #666;
}

.resumo-card {
  background: #f8f8f8;
  padding: 2rem;
  border-radius: 8px;
  border-left: 4px solid #ff9933;
}

.resumo-item {
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

.resumo-item.total {
  font-size: 1.3rem;
  color: #ff9933;
  border-top: 1px solid #e0e0e0;
  padding-top: 1rem;
  margin-top: 1rem;
}

.observacoes {
  margin: 1.5rem 0;
}

.observacoes label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.observacoes textarea {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-family: inherit;
  resize: vertical;
}

.btn-confirmar {
  background: linear-gradient(to right, #4caf50, #45a049);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  width: 100%;
}

.btn-confirmar:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(76, 175, 80, 0.3);
}

.btn-confirmar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.agendamentos-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.agendamento-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: #f8f8f8;
  border-radius: 8px;
  border-left: 4px solid #4caf50;
}

.agendamento-card.cancelado {
  border-left-color: #f44336;
  opacity: 0.7;
}

.agendamento-info {
  flex: 1;
}

.agendamento-date {
  font-weight: 600;
  font-size: 1.1rem;
  color: #1a1a1a;
}

.agendamento-quadras {
  color: #666;
  margin: 0.5rem 0;
}

.agendamento-price {
  font-weight: 600;
  color: #ff9933;
  font-size: 1.1rem;
}

.btn-cancelar {
  background: transparent;
  color: #f44336;
  border: 1px solid #f44336;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cancelar:hover {
  background: #f44336;
  color: white;
}

.loading, .no-agendamentos {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  max-width: 400px;
  width: 90%;
}

.modal-content h3 {
  margin-bottom: 1rem;
  color: #1a1a1a;
}

.modal-content p {
  margin-bottom: 2rem;
  color: #666;
}

.btn-modal {
  background: #ff9933;
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

@media (max-width: 768px) {
  .calendario-grid {
    grid-template-columns: 80px repeat(7, 1fr);
    font-size: 0.8rem;
  }
  
  .quadras-grid {
    grid-template-columns: 1fr;
  }
  
  .week-navigation {
    flex-direction: column;
    gap: 1rem;
  }
  
  .agendamento-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}
</style>
