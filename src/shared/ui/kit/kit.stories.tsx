import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowUpRight, Info } from 'lucide-react'
import { Accordion, Alert, Avatar, AvatarGroup, Badge, BentoCard, Button, Card, Chip, Divider,
  Drawer, Icon, IconButton, Link, Logo, Modal, Popover, Skeleton, Spinner, Tabs, Tag, Toast, Tooltip, Typography } from './index'

const meta = {
  title: 'ПоДелу/Компоненты',
  component: Button,
  args: { children: 'Отправить', variant: 'primary', size: 'md', disabled: false, loading: false },
  argTypes: {
    variant: {control:'select',options:['primary','contrast','outline','ghost','danger']},
    size: {control:'radio',options:['sm','md','lg']},
  },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>
export const Actions: Story = {}
export const Icons: Story = {render: () => <><Icon icon={Info} /> <IconButton icon={ArrowUpRight} label="Перейти" /></>}
export const Text: Story = {render: () => <><Logo /><Typography variant="heading">От задачи к решению</Typography><Link href="/customer">Для заказчика</Link></>}
export const Status: Story = {render: () => <><Badge tone="success">Проверено</Badge> <Tag>CRM</Tag> <Chip selected>Интеграция</Chip></>}
export const People: Story = {render: () => <><Avatar name="Ольга Орлова" /> <AvatarGroup names={['Анна Соколова', 'Иван Смирнов']} /></>}
export const Surfaces: Story = {render: () => <><Card>Заявка</Card><Divider /><BentoCard action={<Button>Открыть</Button>}>Подбор команды</BentoCard></>}
export const Pending: Story = {render: () => <><Spinner /><Skeleton width="60%" /></>}
export const Feedback: Story = {render: () => <><Alert tone="warning">Дополните профиль</Alert><Toast trigger={<Button>Сохранить</Button>}>Готово</Toast></>}
export const Hints: Story = {render: () => <><Tooltip trigger={<Button>Условия</Button>}>Можно изменить</Tooltip> <Popover trigger={<Button>Описание</Button>}>Текст предложения</Popover></>}
const panel = {title:'Проект',description:'Интеграция CRM',children:'Длительность — 6 недель'}
export const Overlays: Story = {render: () => <><Modal {...panel} trigger={<Button>Окно</Button>} /> <Drawer {...panel} trigger={<Button>Панель</Button>} /></>}
const items = [{value:'scope',title:'Задача',content:'Автоматизация отчётов'},{value:'terms',title:'Срок',content:'4 недели'}]
export const Sections: Story = {render: () => <><Tabs items={items} label="Проект" /><Accordion items={items} /></>}
