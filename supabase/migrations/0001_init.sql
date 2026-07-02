-- QLKH Hyundai — schema khởi tạo
-- Chạy toàn bộ file này 1 lần trong Supabase Dashboard -> SQL Editor.

-- ============ profiles ============
-- Một dòng cho mỗi user đăng nhập. Dùng để xác định vai trò (role) khi
-- sau này mở rộng thêm người dùng (admin thấy hết dữ liệu, staff chỉ thấy
-- dữ liệu của mình).
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'admin' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

-- ============ customer_groups (nhóm/trạng thái khách hàng — tự tạo được) ============
-- Thay cho danh sách nhóm cố định trước đây (Tiềm năng/Cơ hội/Đã mua/VIP).
-- Mỗi user có bộ nhóm riêng, seed sẵn 3 nhóm mặc định khi đăng ký (xem trigger
-- handle_new_user bên dưới), và có thể tự thêm nhóm mới (VD: "Khách chờ xe
-- chuẩn bị ra mắt") qua nút "Tạo nhóm mới" trên giao diện.
create table customer_groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) default auth.uid(),
  label text not null,
  color text not null default '#35587A',
  bg text not null default '#DEE7EE',
  -- true = khách thuộc nhóm này được xem là "đã giao xe" (mở hồ sơ xe thay vì
  -- trang chi tiết thường, tính vào tab "Khách đã giao xe"). Mặc định chỉ
  -- nhóm "Đã Cọc" bật cờ này.
  is_delivered_trigger boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Tự động tạo profile + 3 nhóm mặc định khi có user đăng ký lần đầu.
-- Ghi chú: vì hiện chỉ có 1 người dùng, user đầu tiên mặc định là 'admin'.
-- Khi mở thêm người dùng thứ 2 trở đi, cần sửa hàm này để mặc định 'staff'
-- rồi admin tự nâng quyền cho người cần thiết qua bảng profiles.
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'admin');

  insert into public.customer_groups (owner_id, label, color, bg, is_delivered_trigger, sort_order)
  values
    (new.id, 'Tiềm năng', '#B9791F', '#F5E9D6', false, 0),
    (new.id, 'Cơ hội', '#35587A', '#DEE7EE', false, 1),
    (new.id, 'Đã Cọc', '#3F6B4F', '#E4EDE6', true, 2);

  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============ customers ============
create table customers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) default auth.uid(),
  name text not null,
  phone text,
  email text,
  address text,
  group_id uuid references customer_groups(id) on delete set null,
  dob date,
  id_number text,
  id_issue_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ customer_notes (nhật ký chăm sóc/liên hệ) ============
create table customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  owner_id uuid not null references auth.users(id) default auth.uid(),
  text text not null,
  note_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- ============ customer_orders (đơn hàng / doanh thu) ============
create table customer_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  owner_id uuid not null references auth.users(id) default auth.uid(),
  description text not null,
  amount numeric not null default 0,
  status text not null default 'moi' check (status in ('moi', 'dang-xu-ly', 'hoan-thanh', 'da-huy')),
  order_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- ============ appointments (lịch hẹn / follow-up) ============
create table appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  owner_id uuid not null references auth.users(id) default auth.uid(),
  title text,
  appt_date date not null,
  note text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============ quotes (báo giá) ============
create table quotes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  owner_id uuid not null references auth.users(id) default auth.uid(),
  quote_date date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

-- ============ quote_items (từng dòng sản phẩm/dịch vụ trong báo giá) ============
create table quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references quotes(id) on delete cascade,
  owner_id uuid not null references auth.users(id) default auth.uid(),
  description text not null,
  qty numeric not null default 1,
  price numeric not null default 0,
  sort_order int not null default 0
);

-- ============ customer_vehicles (hồ sơ xe/hợp đồng/bảo hiểm — khách đã giao xe) ============
-- Đồng bộ theo file DSKH_HopDong.xlsx của đại lý: nhóm "Thông tin xe",
-- "Giá & thanh toán", "Khuyến mãi", "Bảo Hiểm". Một khách hàng thường chỉ có
-- 1 dòng ở đây (khi group_id trỏ tới nhóm có is_delivered_trigger = true),
-- nhưng để dạng bảng riêng (thay vì nhét vào customers) để sau này hỗ trợ
-- khách mua nhiều xe nếu cần.
create table customer_vehicles (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  owner_id uuid not null references auth.users(id) default auth.uid(),
  -- Thông tin xe
  vehicle_type text,
  vehicle_color text,
  vehicle_year text,
  chassis_number text,
  engine_number text,
  plate_number text,
  -- Giá & thanh toán — deposit/payment_2/payment_3 = Đặt cọc/Đợt 1/Đợt 2 trên
  -- giao diện (giữ tên cột cũ để không phải đổi lại toàn bộ, chỉ đổi nhãn
  -- hiển thị). Mỗi khoản có cờ đã-thanh-toán + ngày thanh toán riêng để theo
  -- dõi trình tự thanh toán.
  contract_price numeric,
  deposit_amount numeric,
  deposit_paid boolean not null default false,
  deposit_paid_date date,
  payment_2 numeric,
  payment_2_paid boolean not null default false,
  payment_2_paid_date date,
  payment_3 numeric,
  payment_3_paid boolean not null default false,
  payment_3_paid_date date,
  loan_amount numeric,
  loan_bank text,
  -- Đã giao xe? (khác với "đã đặt cọc" — dùng để lọc tab "Khách đã giao xe")
  delivered boolean not null default false,
  delivered_date date,
  -- Khuyến mãi
  promotions text,
  -- Bảo hiểm
  insurance_issue_date date,
  insurance_type text,
  insurance_hotline text,
  insurance_renewal_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ indexes ============
create index on customer_groups (owner_id);
create index on customers (owner_id);
create index on customers (group_id);
create index on customer_notes (customer_id);
create index on customer_orders (customer_id);
create index on appointments (owner_id, appt_date);
create index on quotes (customer_id);
create index on quote_items (quote_id);
create index on customer_vehicles (customer_id);
create index on customer_vehicles (insurance_renewal_date);

-- ============ Row Level Security ============
-- Nguyên tắc chung: 1 dòng thuộc về owner_id = auth.uid(); admin thấy được
-- toàn bộ. Điều này đã sẵn sàng cho việc thêm người dùng (staff) sau này
-- mà KHÔNG cần đổi schema — chỉ cần thêm user mới và (tuỳ chọn) gán quyền.

alter table profiles enable row level security;
alter table customer_groups enable row level security;
alter table customers enable row level security;
alter table customer_notes enable row level security;
alter table customer_orders enable row level security;
alter table appointments enable row level security;
alter table quotes enable row level security;
alter table quote_items enable row level security;
alter table customer_vehicles enable row level security;

create policy "own profile select" on profiles for select
  using (id = auth.uid());
create policy "own profile update" on profiles for update
  using (id = auth.uid());

-- customer_groups
create policy "groups select own or admin" on customer_groups for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "groups insert own" on customer_groups for insert
  with check (owner_id = auth.uid());
create policy "groups update own or admin" on customer_groups for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "groups delete own or admin" on customer_groups for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- customers
create policy "customers select own or admin" on customers for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "customers insert own" on customers for insert
  with check (owner_id = auth.uid());
create policy "customers update own or admin" on customers for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "customers delete own or admin" on customers for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- customer_notes
create policy "notes select own or admin" on customer_notes for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "notes insert own" on customer_notes for insert
  with check (owner_id = auth.uid());
create policy "notes update own or admin" on customer_notes for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "notes delete own or admin" on customer_notes for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- customer_orders
create policy "orders select own or admin" on customer_orders for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "orders insert own" on customer_orders for insert
  with check (owner_id = auth.uid());
create policy "orders update own or admin" on customer_orders for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "orders delete own or admin" on customer_orders for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- appointments
create policy "appointments select own or admin" on appointments for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "appointments insert own" on appointments for insert
  with check (owner_id = auth.uid());
create policy "appointments update own or admin" on appointments for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "appointments delete own or admin" on appointments for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- quotes
create policy "quotes select own or admin" on quotes for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "quotes insert own" on quotes for insert
  with check (owner_id = auth.uid());
create policy "quotes update own or admin" on quotes for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "quotes delete own or admin" on quotes for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- quote_items
create policy "quote_items select own or admin" on quote_items for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "quote_items insert own" on quote_items for insert
  with check (owner_id = auth.uid());
create policy "quote_items update own or admin" on quote_items for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "quote_items delete own or admin" on quote_items for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- customer_vehicles
create policy "vehicles select own or admin" on customer_vehicles for select
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "vehicles insert own" on customer_vehicles for insert
  with check (owner_id = auth.uid());
create policy "vehicles update own or admin" on customer_vehicles for update
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "vehicles delete own or admin" on customer_vehicles for delete
  using (owner_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ============ Realtime ============
-- Bật realtime cho các bảng chính để nhiều thiết bị tự đồng bộ.
alter publication supabase_realtime add table customer_groups;
alter publication supabase_realtime add table customers;
alter publication supabase_realtime add table customer_notes;
alter publication supabase_realtime add table customer_orders;
alter publication supabase_realtime add table appointments;
alter publication supabase_realtime add table quotes;
alter publication supabase_realtime add table quote_items;
alter publication supabase_realtime add table customer_vehicles;
