<script setup lang="ts">
import { RouterLink } from 'vue-router'
import CharityLayout from '@/layouts/CharityLayout.vue'
</script>

<template>
  <CharityLayout>
    <section class="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900 pt-20">
      <div class="absolute inset-0 opacity-10">
        <div class="pattern-dots absolute inset-0" />
      </div>
      <div class="animate-float absolute right-20 top-20 h-72 w-72 rounded-full bg-blue-500 opacity-20 mix-blend-multiply blur-3xl filter" />
      <div class="animate-float absolute bottom-20 left-20 h-72 w-72 rounded-full bg-emerald-500 opacity-20 mix-blend-multiply blur-3xl filter" style="animation-delay: 2s" />

      <div class="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-5xl text-center">
          <div class="mb-8 flex justify-center">
            <div class="animate-float flex h-32 w-32 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-md">
              <svg class="h-20 w-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
          </div>

          <h1 class="animate-fadeInUp mb-6 text-5xl font-extrabold leading-tight text-white sm:text-6xl lg:text-7xl">
            معًا نُنقذ الأرواح
            <span class="mt-2 block bg-gradient-to-r from-blue-300 to-emerald-300 bg-clip-text text-transparent">ونُخفف الآلام</span>
          </h1>

          <p class="animate-fadeInUp mx-auto mb-12 max-w-3xl text-xl leading-relaxed text-blue-100 sm:text-2xl">
            صندوق وادي العجب الخيري يساعد المرضى المحتاجين في تكاليف العلاج والأدوية والعمليات الجراحية. تبرعك ينقذ حياة إنسان
          </p>

          <div class="animate-fadeInUp mb-16 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <a href="#donate" class="group flex transform items-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-8 py-4 text-lg font-bold text-white shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-blue-500/50 sm:px-12 sm:py-6 sm:text-2xl">
              <svg class="h-8 w-8 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>ساهم في إنقاذ حياة</span>
            </a>
            <a href="#about" class="flex transform items-center gap-3 rounded-2xl border-2 border-white/30 bg-white/10 px-8 py-4 text-lg font-bold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:bg-white/20 sm:px-12 sm:py-6 sm:text-2xl">
              <span>تعرف على مهمتنا</span>
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </a>
          </div>

          <div class="animate-fadeInUp mx-auto grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-3">
            <div class="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:bg-white/20">
              <div class="counter mb-2 text-3xl font-extrabold text-blue-300 sm:text-5xl">+500</div>
              <div class="text-lg font-semibold text-blue-100">مريض تم مساعدته</div>
            </div>
            <div class="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:bg-white/20">
              <div class="counter mb-2 text-3xl font-extrabold text-blue-300 sm:text-5xl">+200</div>
              <div class="text-lg font-semibold text-blue-100">عملية جراحية</div>
            </div>
            <div class="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:bg-white/20">
              <div class="mb-2 text-3xl font-extrabold text-blue-300 sm:text-5xl">
                <span class="counter">+5</span>
                <span class="text-2xl sm:text-3xl">مليون</span>
              </div>
              <div class="text-lg font-semibold text-blue-100">ريال تم جمعه</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="about" class="bg-white py-20">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-6xl">
          <div class="mb-16 text-center">
            <h2 class="mb-4 text-4xl font-extrabold text-gray-900 sm:text-5xl">
              من <span class="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">نحن</span>
            </h2>
            <div class="mx-auto h-1 w-24 rounded-full bg-gradient-to-r from-blue-600 to-emerald-500" />
          </div>

          <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div class="space-y-6">
              <div class="rounded-3xl border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-emerald-50 p-8">
                <h3 class="mb-3 text-2xl font-bold text-gray-900">مهمتنا</h3>
                <p class="text-lg leading-relaxed text-gray-700">
                  تقديم الدعم المالي للمرضى المحتاجين لتغطية تكاليف العلاج والأدوية والعمليات الجراحية، وإنقاذ الأرواح وتخفيف معاناة المرضى وأسرهم.
                </p>
              </div>
              <div class="rounded-3xl border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-emerald-50 p-8">
                <h3 class="mb-3 text-2xl font-bold text-gray-900">رؤيتنا</h3>
                <p class="text-lg leading-relaxed text-gray-700">
                  أن نكون الملاذ الأول للمرضى المحتاجين، حيث لا يُحرم أي مريض من العلاج بسبب عدم القدرة المالية، ونساهم في بناء مجتمع صحي متكافل.
                </p>
              </div>
            </div>

            <div class="space-y-6">
              <h3 class="mb-8 text-2xl font-bold text-gray-900 sm:text-3xl">ما نقدمه للمرضى</h3>
              <div class="space-y-4">
                <div class="rounded-2xl border-r-4 border-blue-600 bg-white p-6 shadow-lg">
                  <h4 class="mb-2 text-xl font-bold text-gray-900">تكاليف العمليات الجراحية</h4>
                  <p class="text-gray-600">نتكفل بتكاليف العمليات الجراحية العاجلة والضرورية للمرضى المحتاجين</p>
                </div>
                <div class="rounded-2xl border-r-4 border-emerald-500 bg-white p-6 shadow-lg">
                  <h4 class="mb-2 text-xl font-bold text-gray-900">تكاليف الدواء</h4>
                  <p class="text-gray-600">توفير الأدوية المكلفة والضرورية للمرضى غير القادرين</p>
                </div>
                <div class="rounded-2xl border-r-4 border-cyan-500 bg-white p-6 shadow-lg">
                  <h4 class="mb-2 text-xl font-bold text-gray-900">تكاليف التحاليل المخبرية</h4>
                  <p class="text-gray-600">تغطية تكاليف التحاليل الطبية اللازمة للتشخيص والمتابعة</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="donate" class="bg-white py-20">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-6xl">
          <div class="mb-16 text-center">
            <h2 class="mb-4 text-4xl font-extrabold text-gray-900 sm:text-5xl">
              ساهم في <span class="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">إنقاذ حياة</span>
            </h2>
            <p class="mx-auto max-w-3xl text-xl text-gray-600">تبرعك اليوم قد ينقذ حياة مريض محتاج. كل ريال يُحدث فرقًا</p>
          </div>

          <div class="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div class="space-y-8">
              <div class="rounded-3xl bg-gradient-to-br from-blue-600 to-emerald-500 p-8 text-white shadow-2xl">
                <div class="mb-6 text-center">
                  <h3 class="mb-3 text-2xl font-bold sm:text-3xl">اشتراك شهري</h3>
                  <p class="text-lg text-blue-100">كن شريكاً دائماً في الخير</p>
                </div>
                <div class="rounded-2xl border-2 border-white/20 bg-white/10 p-8 backdrop-blur-sm">
                  <div class="mb-6 text-center">
                    <div class="mb-2 text-4xl font-extrabold sm:text-6xl">1,000</div>
                    <div class="text-xl font-semibold text-blue-100">
                      ريال شهرياً <span class="font-bold text-yellow-300 underline decoration-2 underline-offset-4">على الأقل</span>
                    </div>
                  </div>
                  <ul class="space-y-4 text-blue-50">
                    <li>مساهمة مستمرة في إنقاذ الأرواح</li>
                    <li>دعم شهري لمرضى محتاجين</li>
                    <li>أجر متجدد كل شهر</li>
                  </ul>
                </div>
                <p class="mt-6 text-center text-sm leading-relaxed text-blue-100">
                  يمكنك الاشتراك الشهري بإيداع 1,000 ريال شهرياً <span class="font-bold text-yellow-300">على الأقل</span> في أي من حساباتنا البنكية أو عبر محفظة جيب
                </p>
                <div class="mt-6 text-center">
                  <RouterLink to="/join" class="inline-block rounded-2xl bg-white px-6 py-3 font-bold text-blue-700 transition hover:-translate-y-0.5">
                    سجّل بيانات اشتراكك
                  </RouterLink>
                </div>
              </div>
            </div>

            <div class="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl sm:p-8">
              <div class="mb-8 text-center">
                <h3 class="mb-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">طرق التبرع</h3>
                <p class="text-base text-gray-500">اختر الطريقة المناسبة لك وأكمل التحويل</p>
              </div>

              <div class="space-y-6">
                <div class="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
                  <div class="border-b border-blue-100 bg-gradient-to-br from-blue-50 to-emerald-50 px-6 py-7 sm:py-8">
                    <img src="/alkuraimi-logo.png" alt="بنك الكريمي للتمويل الأصغر الإسلامي" class="mx-auto h-auto w-full max-w-xs object-contain invert sm:max-w-sm md:max-w-md" loading="lazy" />
                  </div>
                  <div class="grid grid-cols-1 gap-3 bg-gray-50 p-4 md:grid-cols-3 md:gap-4 md:p-5">
                    <div class="rounded-xl border border-blue-100 bg-white p-4 text-center">
                      <span class="mb-3 inline-block rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 px-3 py-1 text-xs font-bold text-white">ريال يمني</span>
                      <p class="mb-2 text-sm font-semibold text-gray-600">الحساب الرئيسي</p>
                      <p class="font-mono text-sm font-bold text-gray-900 sm:text-base" dir="ltr">121525025</p>
                    </div>
                    <div class="rounded-xl border border-blue-100 bg-white p-4 text-center">
                      <span class="mb-3 inline-block rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 px-3 py-1 text-xs font-bold text-white">ريال سعودي</span>
                      <p class="mb-2 text-sm font-semibold text-gray-600">حساب التحويل</p>
                      <p class="font-mono text-sm font-bold text-gray-900 sm:text-base" dir="ltr">421204501</p>
                    </div>
                    <div class="rounded-xl border border-blue-100 bg-white p-4 text-center">
                      <span class="mb-3 inline-block rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 px-3 py-1 text-xs font-bold text-white">ريال يمني</span>
                      <p class="mb-2 text-sm font-semibold text-gray-600">حساب عدن</p>
                      <p class="font-mono text-sm font-bold text-gray-900 sm:text-base" dir="ltr">3155039611</p>
                    </div>
                  </div>
                </div>

                <div class="overflow-hidden rounded-2xl border border-red-100 shadow-sm">
                  <div class="flex items-center gap-4 border-b border-red-100 bg-white px-6 py-5">
                    <img src="/jaib-logo.png" alt="محفظة جيب" class="h-12 w-auto shrink-0 object-contain sm:h-14" loading="lazy" />
                    <div>
                      <h4 class="text-lg font-bold text-gray-900">محفظة جيب</h4>
                      <p class="text-sm text-gray-500">تحويل مباشر عبر المحفظة الإلكترونية</p>
                    </div>
                  </div>
                  <div class="bg-red-50 px-6 py-6">
                    <div class="flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10">
                      <div class="text-center">
                        <p class="mb-2 text-sm font-semibold text-gray-600">رقم المحفظة</p>
                        <p class="font-mono text-2xl font-extrabold tracking-wide text-gray-900 sm:text-3xl" dir="ltr">771426679</p>
                      </div>
                      <div class="text-center">
                        <p class="mb-3 text-sm font-semibold text-gray-600">أو امسح رمز QR</p>
                        <img src="/jaib-qrcode.png" alt="رمز QR لمحفظة جيب" class="mx-auto h-36 w-36 rounded-xl border border-red-100 bg-white p-2 shadow-sm sm:h-40 sm:w-40" loading="lazy" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-blue-50 py-16">
      <div class="container mx-auto px-4 text-center sm:px-6 lg:px-8">
        <div class="mx-auto max-w-4xl rounded-3xl border border-blue-100 bg-white p-8 shadow-xl sm:p-12">
          <h2 class="mb-6 text-3xl font-extrabold text-gray-900 sm:text-4xl">هل تحتاج إلى مساعدة طبية؟</h2>
          <p class="mb-10 text-xl leading-relaxed text-gray-600">
            نحن هنا لخدمتك. إذا كنت مريضاً وبحاجة لدعم في تكاليف العلاج أو الأدوية، يمكنك التقديم الآن عبر بوابتنا الإلكترونية وسيقوم فريقنا بمراجعة حالتك.
          </p>
          <RouterLink to="/apply" class="inline-flex items-center rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 px-8 py-4 text-xl font-bold text-white shadow-lg transition hover:-translate-y-1">
            تقديم طلب مساعدة
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900 py-20 text-white">
      <div class="container mx-auto px-4 text-center sm:px-6 lg:px-8">
        <h2 class="mb-6 text-4xl font-extrabold sm:text-5xl">تواصل معنا</h2>
        <p class="mx-auto mb-12 max-w-3xl text-xl leading-relaxed text-blue-100">نحن هنا لمساعدتك. تواصل معنا لأي استفسار أو للتقديم على المساعدة الطبية</p>
        <div class="mx-auto mb-12 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
          <div class="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md">
            <h3 class="mb-2 text-xl font-bold">الهاتف</h3>
            <a class="text-blue-100" dir="ltr" href="tel:+967771426679">+967771426679</a>
          </div>
          <div class="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md">
            <h3 class="mb-2 text-xl font-bold">العنوان</h3>
            <p class="text-blue-100">اليمن - صنعاء - تعز</p>
          </div>
        </div>
        <a
          href="https://wa.me/967771426679"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition hover:-translate-y-1 hover:bg-white/20"
          aria-label="واتساب"
        >
          <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>
      </div>
    </section>
  </CharityLayout>
</template>
