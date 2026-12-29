<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import BaseButton from '../components/BaseButton.vue'
import FormField from '../components/FormField.vue'
import WaveBackground from '../components/WaveBackground.vue'
import { computed, ref } from 'vue'

const auth = useAuthStore()
const router = useRouter()

const emailForgot = ref('')
const email = ref('Mflow-admin@mis-implants.com')
const password = ref('');//('')madmin123
//const email = ref('')
//const password = ref('');//('')

const isSubmitting = ref(false)
const errorMessage = ref('')
const useTestEnvironment = computed(
  {
  get: () => auth.useTestEnvironment,
  set: (value) => auth.setUseTestEnvironment(value),
})
const homeByRole = { admin: 'home', client: 'main' }


async function handleLogin()
{
  errorMessage.value = ''
  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter your email and password.'
    return
  }
  isSubmitting.value = true
  const success = await auth.login(email.value, password.value)
  isSubmitting.value = false
  if (success) {
    router.push({ name: homeByRole[auth.viewMode] })////////Redirect according to the user type role
    //router.push({ name: 'home' })
    //after logout:
    //router.push({ name: 'login' })
  } else {
    errorMessage.value = auth.error
  }
}

//////////////////////////////////////////////////////////////////////////////////////////////////////
//// FORGOT PASS MODE
//////////////////////////////////////////////////////////////////////////////////////////////////////
const isForgotMode = ref(false)
const forgotScreen = ref("form")//form/sent

async function handleRenew() {
  if (!emailForgot.value) {
    //errorMessage.value = 'Please enter your email'
    return
  }
  isSubmitting.value = true
  const success = await auth.renewPassword(emailForgot.value)
  isSubmitting.value = false
  forgotScreen.value = 'sent'
  if (success) {
    //router.push({ name: homeByRole[auth.viewMode] })////////Redirect according to the user type role
  }  
}
</script>

<template>
   <div style="position: absolute;z-index: 1;width: 100%; height: 400px;">
    <WaveBackground 
        :show-controls="false"
        gradient-style="simple"
        :gradient-angle="135"
        gradient-color-1="#202020"
        gradient-color-2="#202020"

        :hue="230" 
        :fade = "3"
        :amp = "0.5"
        :speed="0.3" 
        :count="10" 
        :lineWidth = "0.3"
        :mouse-steer="2"
        />
  </div>       

      <!-- <div class="checkbox-row">
        <label class="checkbox-label">
          <input type="checkbox" v-model="useTestEnvironment" @change="auth.setUseTestEnvironment($event.target.checked)" />
          Use test environment
        </label>
      </div> -->


  <div class="login-screen" >
    <form class="login-card" @submit.prevent="handleLogin" v-if="!isForgotMode">
      <div class="login-brand">
        <img class="brand-logo" src="/assets/img/logo.svg" alt="" />
      </div>
      <h2>Sign me in</h2>
      <FormField v-model="email" label="Email" type="email" placeholder="you@company.com" />
      <FormField v-model="password" label="Password" type="password" placeholder="••••••••" />
      <a style="font-size:11px;color:var(--blueMain);cursor: pointer;" @click="isForgotMode=true;forgotScreen='form'">Forgot password?</a>
      <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      <BaseButton :disabled="isSubmitting" type="submit" variant="primary" class="submit-btn">
        {{ isSubmitting ? 'Signing in...' : 'Sign in' }}
      </BaseButton>
      <div class="checkbox-row">
        <span style="color:#ccc !important;font-size: 11px;padding-right: 5px;">New member ? </span> 
        <RouterLink style="font-size:11px;color:var(--blueMain)" to="/register">Sign-Up</RouterLink>
      </div>
    </form>

    <!-- /////////////////////// FORGOT PASS MODE /////////////////////// -->
    <form class="login-card" @submit.prevent="handleRenew" v-else>
      <div class="login-brand">
        <img class="brand-logo" src="/assets/img/logo.svg" alt="" />
      </div>

      <div v-if="forgotScreen=='form'">
        <h2>Retrieve password</h2>
        <FormField v-model="emailForgot" label="Email" type="email" placeholder="you@company.com" />      
        <div style="color:#fff;font-size: 11px;padding-bottom: 8px;">
            Please enter the email you signed up with and we'll send you a link to renew password
        </div>
        <BaseButton type="submit" variant="primary" class="submit-btn">
          Renew password
        </BaseButton>
        <div class="checkbox-row">
          <span style="color:#ccc !important;font-size: 11px;padding-right: 5px;">New member ? </span> 
          <RouterLink style="font-size:11px;color:var(--blueMain)" to="/register">Sign-Up</RouterLink>
        </div>
      </div>
      <div v-if="forgotScreen=='sent'">
        <h2>An email has been sent to reset your password</h2>
        <h3>please click the reset link</h3>
      </div>

      <div class="checkbox-row">
        <a style="font-size:11px;color:var(--blueMain);cursor: pointer;" @click="isForgotMode=false;">Back to Login</a>
      </div>

    </form>


  </div>
</template>

<style scoped>

.login-screen {

    position: absolute;
    z-index: 100;
    width: 100%;
    height: 100%;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;

    /* background-color: #0c0e12; */
    background-attachment: fixed;
    /* background-image: linear-gradient(180deg, #F8FAFC, #bac8d7); */
    /* background: linear-gradient(180deg, #F8FAFC 0%, #bac8d7 100%); */
    min-height: 100vh;
    background-size: cover;
    background-repeat: no-repeat;
    background: rgba(0,0,0,0.5);
  /* background: var(--bg);
  background-image: radial-gradient(circle at 20% 20%, rgba(245, 166, 35, 0.06), transparent 40%); */
}

.login-card {
  width: 100%;
  max-width: 300px;
  /* background: var(--surface); */
  /* border: 1px solid var(--border); */
  border-radius: var(--radius-lg);
  padding: 32px;
  /* background: #1b1f29; */
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 24px;
}

.brand-logo {
  width: 100%;
  max-width: 180px;
  height: auto;
  display: block;
}

.brand-mark {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  background: var(--accent-dim);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(245, 166, 35, 0.3);
  font-size: 14px;
}

.login-screen h2 {
  font-size: 19px;line-height: 22px;
  margin-bottom: 6px;
  color: #fff;
  padding-bottom: 10px;
}
.login-screen h3 {
  font-size: 14px;
  color: #fff;
  padding-bottom: 10px;
  opacity: 0.8;
}
.subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 22px;
}

.submit-btn {
  width: 100%;
  margin-top: 6px;
  padding: 10px;
}

  .checkbox-row {
    margin: 16px 0 8px;
  }

  .checkbox-label {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: var(--text-secondary);
  }

  .checkbox-label input[type='checkbox'] {
    width: 16px;
    height: 16px;
  }

</style>