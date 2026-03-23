import { useState, useEffect } from 'react';
import bridge from '@vkontakte/vk-bridge';
import { ConfigProvider, AppRoot, SplitLayout, SplitCol, View, Panel, PanelHeader, Button, Div, Text, Card } from '@vkontakte/vkui';
import '@vkontakte/vkui/dist/vkui.css';

const EMOTIONS = [
  { emoji: '😀', name: 'Радость', color: '#FFD93D' },
  { emoji: '😢', name: 'Грусть', color: '#6ECAF5' },
  { emoji: '😡', name: 'Злость', color: '#FF6B6B' },
  { emoji: '😰', name: 'Тревога', color: '#9B59B6' },
  { emoji: '🤔', name: 'Задумчивость', color: '#95A5A6' },
  { emoji: '😴', name: 'Усталость', color: '#34495E' },
  { emoji: '🤩', name: 'Восторг', color: '#E91E63' },
  { emoji: '😌', name: 'Спокойствие', color: '#2ECC71' },
];

function App() {
  const [view, setView] = useState<'home' | 'select' | 'result'>('home');
  const [emotion, setEmotion] = useState<typeof EMOTIONS[0] | null>(null);
  const [scheme, setScheme] = useState<'light'|'dark'>('light');

  useEffect(() => {
    bridge.send('VKWebAppInit');
    bridge.subscribe((e) => { if (e.detail.type === 'VKWebAppUpdateConfig') setScheme(e.detail.data?.scheme === 'space_gray' ? 'dark' : 'light'); });
  }, []);

  const select = (e: typeof EMOTIONS[0]) => { setEmotion(e); setView('result'); };
  const share = async () => {
    if (!emotion) return;
    const text = `Моя эмоция дня: ${emotion.emoji} ${emotion.name}`;
    try { await bridge.send('VKWebAppShowWallPostBox', { message: text }); } catch {}
  };

  return (
    <ConfigProvider colorScheme={scheme}>
      <AppRoot><SplitLayout><SplitCol><View activePanel={view}>
        <Panel id="home"><PanelHeader>Эмоция дня</PanelHeader>
          <Div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <Text style={{ fontSize: '80px', display: 'block', marginBottom: '20px' }}>😊</Text>
            <Text style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>Эмоция дня</Text>
            <Text style={{ color: '#666', marginBottom: '32px' }}>Какая эмоция у тебя сегодня?</Text>
            <Button size="l" onClick={() => setView('select')}>Выбрать</Button>
          </Div>
        </Panel>
        <Panel id="select"><PanelHeader>Выбери эмоцию</PanelHeader>
          <Div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', padding: '16px' }}>
            {EMOTIONS.map(e => (
              <Card key={e.name} style={{ padding: '20px', textAlign: 'center', cursor: 'pointer', background: e.color + '22' }} onClick={() => select(e)}>
                <Text style={{ fontSize: '40px', display: 'block' }}>{e.emoji}</Text>
                <Text style={{ fontSize: '14px' }}>{e.name}</Text>
              </Card>
            ))}
          </Div>
        </Panel>
        <Panel id="result"><PanelHeader>Эмоция дня</PanelHeader>
          <Div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <Text style={{ fontSize: '80px', display: 'block', marginBottom: '16px' }}>{emotion?.emoji}</Text>
            <Text style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px', color: emotion?.color }}>{emotion?.name}</Text>
            <Text style={{ color: '#666', marginBottom: '32px' }}>Твоя эмоция сегодня</Text>
            <Button size="l" onClick={share} style={{ marginBottom: '12px' }}>Поделиться</Button>
            <br /><Button onClick={() => setView('home')}>Изменить</Button>
          </Div>
        </Panel>
      </View></SplitCol></SplitLayout></AppRoot>
    </ConfigProvider>
  );
}
export default App;
