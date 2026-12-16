import { Suspense, lazy, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, Search } from 'lucide-react'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '../liquid-glass/glass-button-group'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '../liquid-glass/glass-dropdown-menu'
import BrandLogo from '../brand/BrandLogo.jsx'
import NavHost from '../ai/NavHost.jsx'
import { NAV, sectionKey } from './navConfig.js'
import { playGlassTap } from '../../utils/glassSound.js'

/* ══ نموذج النافبار الجديد (صفحة التجربة /lab/motion بس) ══════════════
   - النافبار كله قطعة زجاج واحدة (GlassButtonGroup): بيتنفخ تحت الماوس،
     والضغطة بتنوّر الزجاج مكانها وتكبّره.
   - «الفِردِكت» و«مساحة»: القايمة بتنتفخ من جسم النافبار نفسه، ماسكة فيه
     برقبة زجاج بتترفّع وتتقطع، وبترجع بنفس الحركة بالعكس (GlassDropdownMenu).
     قايمة واحدة ليها زرارين: محتواها بيتغيّر حسب الزرار اللي اتداس.
   - البحث: زرار أيقونة كلمته بتطلع جنبه تحت الماوس، ولما تدوسه النافبار
     بيختفي وشريط البحث بيظهر مكانه. */

const NavGlassSearch = lazy(() => import('./NavGlassSearch.jsx'))

export default function NavProto({ searchIndex }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const active = sectionKey(pathname)
  const [menuKey, setMenuKey] = useState('verdict')
  const [searching, setSearching] = useState(false)
  // على الموبايل: زرار «القائمة» بيفتح كل الأقسام من نفس الزجاج
  const menu = useMemo(() => {
    if (menuKey === 'all') {
      return { children: NAV.flatMap((n) => (n.children ? n.children : [{ ...n, sub: n.sub ?? '' }])) }
    }
    return NAV.find((n) => n.key === menuKey)
  }, [menuKey])

  if (searching) {
    return (
      <div className="qz-proto-nav" dir="rtl">
        <Suspense fallback={null}>
          <NavGlassSearch
            index={searchIndex}
            top={0}
            width={Math.min(640, window.innerWidth - 24)}
            onPick={(item) => {
              setSearching(false)
              if (item?.to) navigate(item.to)
            }}
            onClose={() => setSearching(false)}
          />
        </Suspense>
      </div>
    )
  }

  return (
    <div className="qz-proto-nav" dir="rtl">
      <GlassDropdownMenu>
        <GlassButtonGroup aria-label="التنقل الرئيسي" size="lg" material="clear" className="qz-proto-body">
          <GlassButtonGroupItem asChild>
            <Link to="/" aria-label="قاسمز — الرئيسية" className="qz-proto-brand" onClick={() => playGlassTap()}>
              <BrandLogo variant="glass" title="قاسمز" />
            </Link>
          </GlassButtonGroupItem>
          {/* فقاعة قاسم الافتراضي (AI) جوه نفس الزجاج */}
          <span className="qz-proto-host">
            <NavHost navTheme="glass" navTone="dark" compact={false} searchExpanded={searching} onOpenChange={() => {}} />
          </span>
          <GlassButtonGroupSeparator />
          {NAV.map((item) => {
            const isActive = active === item.key
            const Icon = item.icon
            if (item.children) {
              return (
                <GlassDropdownMenuTrigger key={item.key} asChild>
                  <GlassButtonGroupItem
                    className="qz-proto-item"
                    data-active={isActive ? 'true' : undefined}
                    onPointerDown={() => setMenuKey(item.key)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && setMenuKey(item.key)}
                  >
                    <Icon aria-hidden="true" />
                    {item.label}
                    <ChevronDown aria-hidden="true" className="opacity-60" />
                  </GlassButtonGroupItem>
                </GlassDropdownMenuTrigger>
              )
            }
            return (
              <GlassButtonGroupItem key={item.key} asChild>
                <Link
                  to={item.to}
                  className="qz-proto-item"
                  data-active={isActive ? 'true' : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => playGlassTap()}
                >
                  <Icon aria-hidden="true" />
                  {item.label}
                </Link>
              </GlassButtonGroupItem>
            )
          })}
          <GlassDropdownMenuTrigger asChild>
            <GlassButtonGroupItem className="qz-proto-mob" onPointerDown={() => setMenuKey('all')} onKeyDown={() => setMenuKey('all')}>
              <Menu aria-hidden="true" />
              القائمة
            </GlassButtonGroupItem>
          </GlassDropdownMenuTrigger>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem reveal="بحث" onClick={() => setSearching(true)}>
            <Search aria-hidden="true" />
          </GlassButtonGroupItem>
        </GlassButtonGroup>

        <GlassDropdownMenuContent align="center" className="qz-proto-menu min-w-64">
          {(menu?.children ?? []).map((child) => {
            const Icon = child.icon
            return (
              <GlassDropdownMenuItem
                key={child.to}
                className="h-auto py-2.5"
                onClick={() => {
                  playGlassTap()
                  navigate(child.to)
                }}
              >
                <Icon aria-hidden="true" />
                <span className="flex flex-col items-start">
                  <span className="font-bold">{child.label}</span>
                  {child.sub && <span className="text-xs opacity-60">{child.sub}</span>}
                </span>
              </GlassDropdownMenuItem>
            )
          })}
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </div>
  )
}
