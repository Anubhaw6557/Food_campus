import fs from 'fs'
import path from 'path'

const pages = [
    'student/Home', 'student/FoodCourts', 'student/ShopDetail', 'student/Cart',
    'student/Orders', 'student/OrderDetail', 'student/Profile', 'student/Tracking',
    'student/Login', 'student/Register',
    'admin/Dashboard', 'admin/FoodCourts', 'admin/ShopManagement', 'admin/MenuManagement',
    'admin/Orders', 'admin/Users', 'admin/Delivery',
    'agent/Dashboard', 'agent/Assignments'
]

pages.forEach(p => {
    const fullPath = path.join(process.cwd(), 'src/pages', p + '.jsx')
    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    const compName = path.basename(p)
    if (!fs.existsSync(fullPath)) {
        fs.writeFileSync(fullPath, `export default function ${compName}() {
  return (
    <div className="p-8 flex items-center justify-center min-h-[50vh]">
      <div className="glass-card p-12 text-center">
        <h1 className="text-3xl font-display text-gradient-orange mb-4">${compName}</h1>
        <p className="text-text-secondary">This page is under construction.</p>
      </div>
    </div>
  )
}
`)
    }
})

console.log('Created placeholder pages successfully.')
