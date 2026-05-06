-- Seed opcional de exemplo. Rode APÓS schema.sql.
-- Cria alguns serviços e produtos. Tutores/Pets podem ser criados pela UI.

insert into public.services (name, category, duration_minutes, price, description) values
  ('Banho cão pequeno', 'banho', 45, 60.00, 'Banho com produtos premium para porte pequeno (até 10kg).'),
  ('Banho cão médio', 'banho', 60, 80.00, 'Banho com produtos premium para porte médio (10–25kg).'),
  ('Banho cão grande', 'banho', 75, 110.00, 'Banho com produtos premium para porte grande (>25kg).'),
  ('Tosa higiênica', 'tosa', 30, 50.00, 'Tosa higiênica em focinho, patas e regiões íntimas.'),
  ('Tosa completa', 'tosa', 90, 120.00, 'Tosa na máquina + tesoura, conforme padrão da raça.'),
  ('Consulta clínica geral', 'consulta', 30, 180.00, 'Consulta com avaliação clínica geral.'),
  ('Consulta especialista', 'consulta', 45, 250.00, 'Consulta com especialidade (cardio, dermato etc.).'),
  ('Hospedagem diária', 'hospedagem', 1440, 90.00, 'Diária de hospedagem com 4 alimentações.')
on conflict do nothing;

insert into public.products (name, sku, category, unit, cost_price, sale_price, stock_qty, stock_min) values
  ('Ração Premium Cão Adulto 15kg', 'RAC-CAO-AD15', 'alimento', 'un', 180.00, 240.00, 12, 3),
  ('Ração Filhote Cão 10kg', 'RAC-FILH-10', 'alimento', 'un', 150.00, 199.00, 8, 2),
  ('Ração Premium Gato 10kg', 'RAC-GAT-10', 'alimento', 'un', 160.00, 210.00, 10, 3),
  ('Coleira couro M', 'ACE-COL-M', 'acessorio', 'un', 35.00, 79.90, 20, 5),
  ('Brinquedo mordedor', 'ACE-BRI-01', 'acessorio', 'un', 12.00, 35.00, 30, 10),
  ('Shampoo neutro 500ml', 'HIG-SHAM-500', 'higiene', 'un', 18.00, 39.90, 25, 8),
  ('Antipulgas comprimido', 'MED-ANTP-01', 'medicamento', 'un', 22.00, 55.00, 50, 15),
  ('Vermífugo cão 5kg', 'MED-VERM-05', 'medicamento', 'un', 8.50, 19.90, 60, 20)
on conflict (sku) do nothing;
